import { useEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import type { Film, FilmCue } from '@/lib/films'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { FramePlayer, constrained } from './frame-player'

/**
 * A film the reader plays by scrolling: a tall track with a sticky stage (native scroll, no
 * hijacking). Scroll progress picks the frame, so scrolling back plays it in reverse.
 * The lines are HTML over the canvas, timed by the same progress.
 *
 * Portrait screens (narrower than 4:5) get the film's own vertical cut.
 * Reduced motion: no film; a few of its frames with their lines, one after another.
 */
const PORTRAIT = 0.8
const FADE_IN = 14 / 480
const FADE_OUT = 12 / 480

const clamp = (v: number) => Math.min(1, Math.max(0, v))

function cueOpacity(c: FilmCue, p: number) {
  const inT = c.heading ? 1 : clamp((p - c.from) / FADE_IN)
  const outT = c.to > 1 ? 0 : clamp((p - (c.to - FADE_OUT)) / FADE_OUT)
  return inT * (1 - outT)
}

export function ScrollFilm({ film }: { film: Film }) {
  const reduced = useReducedMotion()
  return reduced ? <FilmStills film={film} /> : <FilmTrack film={film} length={film.screens ?? 20} />
}

function FilmTrack({ film, length }: { film: Film; length: number }) {
  const track = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const lines = useRef<(HTMLElement | null)[]>([])
  const player = useRef<FramePlayer | null>(null)
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ['start start', 'end end'],
  })

  // the film runs over most of the track: a beat of stillness at either end
  const filmAt = (p: number) => clamp((p - 0.015) / 0.93)

  const paintLines = (p: number) => {
    film.cues.forEach((c, i) => {
      const el = lines.current[i]
      if (!el) return
      const o = cueOpacity(c, p)
      el.style.opacity = String(o)
      el.style.transform = `translate3d(0, ${((1 - o) * 0.18).toFixed(3)}em, 0)`
      // a title stays in the accessibility tree while it waits for its moment: only faded
      if (!c.title) el.style.visibility = o < 0.002 ? 'hidden' : 'visible'
    })
  }

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const t = filmAt(p)
    player.current?.refine()
    player.current?.setProgress(t)
    paintLines(t)
  })

  useEffect(() => {
    const el = canvas.current!
    const light = constrained()
    let portrait = window.innerWidth / window.innerHeight <= PORTRAIT
    const make = () => {
      player.current?.destroy()
      player.current = new FramePlayer(el, portrait ? film.mobile : film.desktop, light)
      // opened part-way down (a reload, "back"): the visitor is already in the film
      if (scrollYProgress.get() > 0) player.current.refine()
      player.current.setProgress(filmAt(scrollYProgress.get()))
    }
    make()
    paintLines(filmAt(scrollYProgress.get()))

    // fetch only when the film is about a screen away
    let started = false
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          player.current?.start()
          io.disconnect()
          started = true
        }
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(track.current!)

    const onResize = () => {
      const next = window.innerWidth / window.innerHeight <= PORTRAIT
      if (next !== portrait) {
        portrait = next
        make()
        if (started) player.current!.start()
      } else player.current?.resize()
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(el)
    return () => {
      io.disconnect()
      ro.disconnect()
      player.current?.destroy()
      player.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [film])

  return (
    <section ref={track} className="film-track" style={{ height: `${length * 100}svh` }} aria-labelledby={`${film.name}-title`}>
      <div className="film-stage">
        <canvas ref={canvas} className="film-canvas" aria-hidden="true" />
        <p className="sr-only">{film.description}</p>
        {film.cues.map((c, i) => {
          const h1 = c.heading || c.title
          const Tag = h1 ? 'h1' : 'p'
          const shown = c.heading
          return (
            <Tag
              key={c.id}
              id={h1 ? `${film.name}-title` : undefined}
              ref={(n: HTMLElement | null) => {
                lines.current[i] = n
              }}
              className="film-line type-display"
              data-desktop={c.place.desktop}
              data-mobile={c.place.mobile}
              data-long={c.text.length > 18 ? '' : undefined}
              data-rows={c.text.includes('\n') ? '' : undefined}
              style={{
                opacity: shown ? 1 : 0,
                visibility: shown || c.title ? 'visible' : 'hidden',
                // a line on rows is sized by its longest row (in characters), so each row stays whole
                ...(c.text.includes('\n') ? { '--row-chars': Math.max(...c.text.split('\n').map((r) => r.length)) } : {}),
              } as React.CSSProperties}
            >
              <Lines text={c.text} />
            </Tag>
          )
        })}
      </div>
    </section>
  )
}

/** A line may be set on more than one row ("\n"): one block, so it stays one item in a flex layout. */
function Lines({ text }: { text: string }) {
  if (!text.includes('\n')) return <>{text}</>
  return (
    <span className="block">
      {text.split('\n').map((row) => (
        <span key={row} className="block">
          {row}
        </span>
      ))}
    </span>
  )
}

/** Reduced motion: the film as four stills with their lines. */
function FilmStills({ film }: { film: Film }) {
  const [portrait, setPortrait] = useState(false)
  useEffect(() => setPortrait(window.innerWidth / window.innerHeight <= PORTRAIT), [])
  const v = portrait ? film.mobile : film.desktop
  const title = film.cues.find((c) => c.heading)
  const last = film.cues[film.cues.length - 1]
  return (
    <section className="film-stills" aria-labelledby={`${film.name}-title`}>
      {title && (
        <h1 id={`${film.name}-title`} className="type-display film-still-line">
          {title.text}
        </h1>
      )}
      {film.stills.map((s, i) => {
        const cue = film.cues.find((c) => c.id === s.cue)
        const prev = i > 0 ? film.stills[i - 1].cue : null
        // a title that arrives with the film is the h1 here too, under its still
        const Caption = cue?.title ? 'h1' : 'figcaption'
        const frame = Math.round(s.at * (v.frames - 1))
        return (
          <figure key={s.at} className="film-still">
            <img
              src={`${v.dir}/${String(frame).padStart(3, '0')}.webp`}
              width={v.width}
              height={v.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
            {cue && cue.id !== prev && (
              <Caption id={cue.title ? `${film.name}-title` : undefined} className="type-display film-still-line">
                <Lines text={cue.text} />
              </Caption>
            )}
          </figure>
        )
      })}
      <p className="type-display film-still-line">{last.text}</p>
      <p className="sr-only">{film.description}</p>
    </section>
  )
}
