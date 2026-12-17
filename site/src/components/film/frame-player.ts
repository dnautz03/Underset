import type { FilmVariant } from '@/lib/films'

/**
 * Plays a frame sequence on a canvas, driven by a progress value (0–1), never by time.
 *
 * Loading: frames are fetched coarse to fine (every 16th, then 8th, 4th, 2nd, all), so the
 * whole film can be scrubbed after a few percent of the bytes and sharpens as the rest arrive.
 * The last two passes follow the first ones (or start at once when the visitor scrolls).
 * With Data Saver on, only every 2nd frame is fetched.
 *
 * Memory: fetched frames stay as compressed blobs (the whole film is a few MB). Only the frames
 * around the current one are decoded into bitmaps, at the size the canvas needs (never above the
 * frame's own), and those far behind are released as the playhead moves.
 *
 * Drawing: the nearest decoded frame to the playhead is drawn, cover-fit (cutting at most a sixth
 * of its height), only when it changes.
 */
const WINDOW = 8
const KEEP = 20
const FETCHES = 6
const DECODES = 3
/** The most of a frame's height cover-fit may cut away. */
const MAX_CROP = 0.16

type Bitmap = ImageBitmap | HTMLImageElement

/** A film's black: the darkest of a frame's edge pixels (both sides, top to bottom). */
function edgeColour(bmp: Bitmap): string {
  const c = document.createElement('canvas')
  c.width = 2
  c.height = 24
  const g = c.getContext('2d', { willReadFrequently: true })
  if (!g) return '#000'
  g.drawImage(bmp, 0, 0, 1, bmp.height, 0, 0, 1, 24)
  g.drawImage(bmp, bmp.width - 1, 0, 1, bmp.height, 1, 0, 1, 24)
  const d = g.getImageData(0, 0, 2, 24).data
  let best = [0, 0, 0]
  let low = Infinity
  for (let k = 0; k < d.length; k += 4) {
    const l = d[k] + d[k + 1] + d[k + 2]
    if (l < low) {
      low = l
      best = [d[k], d[k + 1], d[k + 2]]
    }
  }
  return `rgb(${best[0]} ${best[1]} ${best[2]})`
}

/**
 * Only the visitor's own Data Saver choice thins the film (every 2nd frame). Not the browser's
 * connection estimate (effectiveType): Chrome often reports "3g" on a good connection, and
 * thinning on that made the films play at a few frames a second for everyone it misjudged.
 * Slow connections are already served by the coarse-to-fine order.
 */
export function constrained() {
  const n = navigator as Navigator & { connection?: { saveData?: boolean } }
  return Boolean(n.connection?.saveData)
}

export class FramePlayer {
  private ctx: CanvasRenderingContext2D
  private blobs: (Blob | undefined)[]
  private bitmaps = new Map<number, Bitmap>()
  private decoding = new Set<number>()
  private queue: number[]
  private fetching = 0
  private target = 0
  private drawn = -1
  private edge?: string
  private started = false
  private dead = false
  private aborter = new AbortController()
  private stride: number

  constructor(
    private canvas: HTMLCanvasElement,
    private v: FilmVariant,
    light: boolean,
  ) {
    this.ctx = canvas.getContext('2d', { alpha: false })!
    this.blobs = new Array(v.frames)
    this.stride = light ? 2 : 1
    // coarse to fine, each pass in order
    // Every 16th, 8th and 4th frame first: the whole film, scrubbable, for about a quarter of
    // its bytes. Then the rest (every 2nd, then all), as soon as that pass is in or the visitor
    // scrolls, whichever comes first; frames near the playhead always go first.
    const order: number[] = []
    const fine: number[] = []
    const seen = new Set<number>()
    for (const step of [16, 8, 4, 2, 1]) {
      if (step < this.stride) break
      for (let i = 0; i < v.frames; i += step) if (!seen.has(i)) seen.add(i), (step >= Math.max(4, this.stride) ? order : fine).push(i)
    }
    if (!seen.has(v.frames - 1)) order.push(v.frames - 1)
    this.queue = order
    this.fine = fine
    this.resize()
  }

  private fine: number[]

  /** Start fetching (when the film is about to come into view). */
  start() {
    if (this.started || this.dead) return
    this.started = true
    for (let i = 0; i < FETCHES; i++) this.pump()
  }

  /** The visitor is playing the film: fetch the frames in between too. */
  refine() {
    if (!this.fine.length || this.dead) return
    this.queue.push(...this.fine)
    this.fine = []
    this.prioritise()
    if (!this.started) return
    // pumps that ran dry have stopped: start them again
    for (let i = this.fetching; i < FETCHES; i++) this.pump()
  }

  setProgress(p: number) {
    const t = Math.round(Math.min(1, Math.max(0, p)) * (this.v.frames - 1))
    if (t === this.target && this.drawn !== -1) return
    this.target = t
    this.prioritise()
    this.decodeAround()
    this.draw()
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(this.canvas.clientWidth * dpr)
    const h = Math.round(this.canvas.clientHeight * dpr)
    if (w && h && (this.canvas.width !== w || this.canvas.height !== h)) {
      this.canvas.width = w
      this.canvas.height = h
      this.drawn = -1
      this.draw()
    }
  }

  destroy() {
    this.dead = true
    this.aborter.abort()
    for (const b of this.bitmaps.values()) if ('close' in b) b.close()
    this.bitmaps.clear()
    this.blobs = []
  }

  private url(i: number) {
    return `${this.v.dir}/${String(i).padStart(3, '0')}.webp`
  }

  /** Move frames near the playhead to the front of the fetch queue. */
  private prioritise() {
    const near = this.queue.filter((i) => Math.abs(i - this.target) <= WINDOW)
    if (!near.length) return
    near.sort((a, b) => Math.abs(a - this.target) - Math.abs(b - this.target))
    const rest = this.queue.filter((i) => Math.abs(i - this.target) > WINDOW)
    this.queue = [...near, ...rest]
  }

  private async pump() {
    while (!this.dead && this.queue.length) {
      const i = this.queue.shift()!
      if (this.blobs[i]) continue
      this.fetching++
      try {
        const r = await fetch(this.url(i), { signal: this.aborter.signal })
        if (r.ok) this.blobs[i] = await r.blob()
      } catch {
        if (this.dead) return
      } finally {
        this.fetching--
      }
      if (Math.abs(i - this.target) <= WINDOW) this.decodeAround()
    }
    // the scrubbable pass is in: go on with the rest without waiting for a scroll, so the film
    // is whole by the time the visitor plays it
    if (!this.dead && !this.queue.length && this.fine.length) this.refine()
  }

  private decodeAround() {
    if (this.dead) return
    const want: number[] = []
    for (let d = 0; d <= WINDOW; d++) {
      for (const i of d ? [this.target + d, this.target - d] : [this.target]) {
        if (i < 0 || i >= this.v.frames) continue
        if (this.blobs[i] && !this.bitmaps.has(i) && !this.decoding.has(i)) want.push(i)
      }
    }
    for (const i of want) {
      if (this.decoding.size >= DECODES) break
      this.decode(i)
    }
    this.evict()
  }

  private async decode(i: number) {
    const blob = this.blobs[i]
    if (!blob) return
    this.decoding.add(i)
    try {
      let bmp: Bitmap
      if (typeof createImageBitmap === 'function') {
        const s = Math.min(1, Math.max(this.canvas.width / this.v.width, this.canvas.height / this.v.height))
        const opts: ImageBitmapOptions =
          s < 0.95 ? { resizeWidth: Math.ceil(this.v.width * s), resizeHeight: Math.ceil(this.v.height * s), resizeQuality: 'high' } : {}
        try {
          bmp = await createImageBitmap(blob, opts)
        } catch {
          bmp = await createImageBitmap(blob)
        }
      } else {
        const img = new Image()
        const url = URL.createObjectURL(blob)
        img.src = url
        await img.decode()
        URL.revokeObjectURL(url)
        bmp = img
      }
      if (this.dead) return void ('close' in bmp && bmp.close())
      this.bitmaps.set(i, bmp)
    } catch {
      /* a frame that will not decode is skipped; its neighbours stand in */
    } finally {
      this.decoding.delete(i)
    }
    const drawnDist = this.drawn < 0 ? Infinity : Math.abs(this.drawn - this.target)
    if (Math.abs(i - this.target) < drawnDist) this.draw()
    this.decodeAround()
  }

  private evict() {
    if (this.bitmaps.size <= KEEP) return
    const far = [...this.bitmaps.keys()].sort((a, b) => Math.abs(b - this.target) - Math.abs(a - this.target))
    for (const i of far.slice(0, this.bitmaps.size - KEEP)) {
      if (Math.abs(i - this.target) <= WINDOW) break
      const b = this.bitmaps.get(i)!
      if ('close' in b) b.close()
      this.bitmaps.delete(i)
    }
  }

  private nearest() {
    for (let d = 0; d < this.v.frames; d++) {
      if (this.bitmaps.has(this.target - d)) return this.target - d
      if (this.bitmaps.has(this.target + d)) return this.target + d
    }
    return -1
  }

  private draw() {
    const i = this.nearest()
    if (i < 0 || i === this.drawn) return
    const bmp = this.bitmaps.get(i)!
    const cw = this.canvas.width
    const ch = this.canvas.height
    const bw = bmp.width
    const bh = bmp.height
    // cover, but never losing more than MAX_CROP of the frame's height: on a very wide window
    // (21:9) or a portrait tablet the subject would be cut and run into the lines. Past that the
    // frame is fit to the height and the sides are filled with its own edge colour (every film's
    // edges are black), so the bars do not show.
    const cover = Math.max(cw / bw, ch / bh)
    const s = Math.min(cover, ch / (bh * (1 - MAX_CROP)))
    const dw = bw * s
    if (dw < cw - 0.5) {
      this.ctx.fillStyle = this.edge ??= edgeColour(bmp)
      this.ctx.fillRect(0, 0, cw, ch)
    }
    const sw = Math.min(bw, cw / s)
    const sh = ch / s
    const dx = (cw - sw * s) / 2
    this.ctx.imageSmoothingQuality = 'high'
    this.ctx.drawImage(bmp, (bw - sw) / 2, (bh - sh) / 2, sw, sh, dx, 0, sw * s, ch)
    this.drawn = i
  }
}
