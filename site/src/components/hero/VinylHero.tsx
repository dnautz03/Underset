import { useEffect, useRef, useState } from 'react'
import { m, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { VinylArt } from '@/components/brand/VinylArt'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import type { Pose, Vinyl } from './vinyl3d'

/**
 * Hero: the Underset record and the name above it, then "Music discovery. In a class of its own."
 *
 * Native scroll over a tall section with a sticky stage (no hijacking). Scroll
 * progress (0–1) is the only clock: it turns the record in space and reveals the
 * line, so scrolling back plays it in reverse.
 *   on load    the record arrives, then UNDERSET above it (CSS, time-based, once)
 *   0.00–0.06  the record, face on
 *   0.04–0.58  UNDERSET shrinks where it is, at the top
 *   0.06–0.62  it turns about its vertical axis and moves aside (desktop: right; phones: up)
 *   0.30–0.66  the line arrives in the space it leaves
 *   0.66–1.00  hold, then the page carries on
 *
 * First paint is the SVG record (same artwork), so nothing waits for JavaScript.
 * WebGL (three.js, code-split) takes over when it has drawn its first frame. Without
 * WebGL, or on a low-powered device, the SVG plays the same choreography in CSS 3D.
 * Reduced motion: no scroll sequence; the record and the line are shown together.
 */

type Layout = { w: number; h: number; mobile: boolean; diameter: number }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function measure(): Layout {
  const w = window.innerWidth
  const h = window.innerHeight
  const mobile = w < 1024
  const diameter = mobile ? Math.min(w * 0.84, h * 0.5) : Math.min(h * 0.72, w * 0.5, 760)
  return { w, h, mobile, diameter }
}

/** Where the record starts, lowered a little to leave room for the name above it. */
const startY = (l: Layout) => l.h * (l.mobile ? 0.085 : 0.075)
const NAV = 48

export function poseAt(p: number, l: Layout): Pose {
  const t = easeInOut(clamp((p - 0.06) / 0.56))
  const y0 = startY(l) * (1 - t)
  if (l.mobile) {
    return { x: 0, y: y0 - t * l.h * 0.16, scale: 1 - 0.34 * t, rotY: -0.95 * t, rotX: 0.12 * t, spin: 0.7 * t }
  }
  return { x: t * l.w * 0.24, y: y0 + t * l.h * 0.015, scale: 1 - 0.14 * t, rotY: -1.0 * t, rotX: 0.1 * t, spin: 0.7 * t }
}

/** UNDERSET: big above the record, then smaller, staying at the top. */
type Brand = { x0: number; y0: number; x1: number; y1: number; s1: number }

function brandAt(p: number, b: Brand) {
  const t = easeInOut(clamp((p - 0.04) / 0.54))
  const x = b.x0 + (b.x1 - b.x0) * t
  const y = b.y0 + (b.y1 - b.y0) * t
  const s = 1 + (b.s1 - 1) * t
  return `translate3d(${x}px, ${y}px, 0) scale(${s})`
}

function cssPose(p: Pose) {
  return `translate3d(${p.x}px, ${p.y}px, 0) perspective(1800px) rotateY(${p.rotY}rad) rotateX(${-p.rotX}rad) scale(${p.scale})`
}

/** Is WebGL worth it here? No on low-powered devices, Save-Data, or without WebGL2. */
function canUseWebGL() {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (n.connection?.saveData) return false
  if ((n.deviceMemory ?? 8) < 4 || (n.hardwareConcurrency ?? 8) < 4) return false
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

function Line({ progress, from, still, children, className }: { progress: MotionValue<number>; from: number; still: boolean; children: string; className: string }) {
  const opacity = useTransform(progress, [from, from + 0.16], [0, 1])
  const y = useTransform(progress, [from, from + 0.2], ['0.35em', '0em'])
  if (still) return <span className={`hero-line block ${className}`}>{children}</span>
  return (
    <m.span style={{ opacity, y }} className={`hero-line block ${className}`}>
      {children}
    </m.span>
  )
}

export function VinylHero() {
  const reduced = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const poster = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const layout = useRef<Layout | null>(null)
  const vinyl = useRef<Vinyl | null>(null)
  const frame = useRef(0)
  const brand = useRef<HTMLDivElement>(null)
  const brandGeo = useRef<Brand | null>(null)
  const [gl, setGl] = useState(false)
  // phones: the record moves up through where the line will sit, so the line waits a little longer
  const [late, setLate] = useState(false)

  const { scrollYProgress: progress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const still = useRef(reduced)
  still.current = reduced
  const at = () => (still.current ? 1 : progress.get())

  const draw = () => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const l = layout.current
      if (!l) return
      const p = poseAt(at(), l)
      if (vinyl.current) vinyl.current.render(p)
      if (poster.current) poster.current.style.transform = cssPose(p)
      if (brand.current && brandGeo.current) brand.current.style.transform = brandAt(at(), brandGeo.current)
    })
  }

  // The name's two states, measured: big and centred between the nav and the record,
  // then smaller and still centred at the top. Scaling down from the big size keeps it crisp.
  const place = () => {
    const l = layout.current
    const el = brand.current
    if (!l || !el) return
    const top = l.h / 2 + startY(l) - l.diameter / 2 // the record's top edge at rest
    const room = top - NAV
    el.style.fontSize = '100px'
    const perPx = el.offsetWidth / 100
    const size = Math.min((l.w * (l.mobile ? 0.86 : 0.6)) / perPx, room * (l.mobile ? 0.5 : 0.78), 190)
    el.style.fontSize = `${size}px`
    const bw = el.offsetWidth
    const bh = el.offsetHeight
    const s1 = l.mobile ? 0.62 : 0.4
    brandGeo.current = {
      x0: (l.w - bw) / 2,
      y0: NAV + (room - bh) / 2,
      x1: (l.w - bw * s1) / 2,
      y1: NAV + (l.mobile ? 26 : 36),
      s1,
    }
    el.style.transform = brandAt(at(), brandGeo.current)
    el.dataset.placed = '' // shown (and its entrance played) only once it stands in place
  }

  useMotionValueEvent(progress, 'change', draw)

  // Size the stage; the record's size is set in px so CSS and WebGL agree.
  useEffect(() => {
    const onResize = () => {
      const l = measure()
      layout.current = l
      setLate(l.mobile)
      section.current?.style.setProperty('--vinyl', `${l.diameter}px`)
      vinyl.current?.resize(l.w, l.h, l.diameter)
      place()
      draw()
    }
    onResize()
    // the name's size depends on the display font: measure again once it is in
    document.fonts?.ready.then(onResize).catch(() => undefined)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced])

  // WebGL: after first paint, in an idle moment.
  useEffect(() => {
    if (!canUseWebGL()) return
    let cancelled = false
    let mounted: Vinyl | null = null
    const start = () => {
      import('./vinyl3d')
        .then(async ({ mountVinyl }) => {
          if (cancelled || !canvas.current || !layout.current) return
          mounted = await mountVinyl(canvas.current, { mobile: layout.current.mobile })
          if (cancelled) return mounted.dispose()
          vinyl.current = mounted
          const l = layout.current
          mounted.resize(l.w, l.h, l.diameter)
          mounted.render(poseAt(at(), l))
          setGl(true)
        })
        .catch(() => undefined) // the SVG stays
    }
    // Start on the visitor's first move (scroll, touch, pointer, key): until then the SVG
    // shows the same pose, and loading stays quick on phones. Desktop pointers move at once.
    const events = ['scroll', 'wheel', 'touchstart', 'pointermove', 'pointerdown', 'keydown'] as const
    let started = false
    const go = () => {
      if (started) return
      started = true
      events.forEach((e) => window.removeEventListener(e, go))
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1))
      idle(start)
    }
    events.forEach((e) => window.addEventListener(e, go, { passive: true }))
    if (window.scrollY > 0) go()
    return () => {
      cancelled = true
      events.forEach((e) => window.removeEventListener(e, go))
      mounted?.dispose()
      vinyl.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section ref={section} id="top" aria-labelledby="hero-title" className="vinyl-hero" data-reduced={reduced || undefined}>
      <div className="vinyl-stage">
        <div className="vinyl-light" aria-hidden />
        <div className="vinyl-intro" aria-hidden>
          <div ref={poster} className="vinyl-poster" data-hidden={gl || undefined}>
            <VinylArt className="size-full" sheen />
          </div>
          <canvas ref={canvas} className="vinyl-canvas" data-ready={gl || undefined} />
        </div>
        <div ref={brand} className="hero-brand type-display" aria-hidden>
          <span className="hero-brand-in">Underset</span>
        </div>

        <div className="vinyl-copy">
          <h1 id="hero-title" className="type-display hero-title">
            <span className="sr-only">Underset. </span>
            <Line progress={progress} still={reduced} from={late ? 0.42 : 0.3} className="text-bone">
              Music discovery.
            </Line>
            <Line progress={progress} still={reduced} from={late ? 0.52 : 0.44} className="text-acid">
              In a class of its own.
            </Line>
          </h1>
        </div>
      </div>
    </section>
  )
}
