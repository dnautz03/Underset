import { useEffect, useRef, useState, type RefObject } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { CHAPTERS } from './chapters'

/**
 * Scroll → (chapter, beat). Native scroll only: we read the position, never set it.
 * The steps column holds one block per chapter; the chapter whose block crosses the
 * middle of the screen is on stage, and how far it has crossed picks the beat.
 * State changes only when the chapter or beat changes, so scrolling stays cheap;
 * the scenes animate between states on their own, forwards or backwards.
 */
export function useStoryProgress(target: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target, offset: ['start center', 'end center'] })
  const [pos, setPos] = useState({ chapter: 0, beat: 0 })
  const last = useRef('0:0')

  const update = (p: number) => {
    const n = CHAPTERS.length
    const x = Math.min(n - 1e-6, Math.max(0, p * n))
    const chapter = Math.floor(x)
    const local = x - chapter
    const beats = CHAPTERS[chapter].beats
    // beats play across 10–80% of the chapter: the first holds so the scene is seen whole,
    // the last holds so its payoff stays on screen before the next chapter (or the end) comes
    const beat = Math.min(beats - 1, Math.floor(Math.max(0, local - 0.1) / (0.7 / beats)))
    const key = `${chapter}:${beat}`
    if (key !== last.current) {
      last.current = key
      setPos({ chapter, beat })
    }
  }

  useMotionValueEvent(scrollYProgress, 'change', update)
  // right position on load, on reload mid-page and after a resize
  useEffect(() => {
    update(scrollYProgress.get())
    const on = () => update(scrollYProgress.get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return pos
}

/**
 * Phones (no sticky stage): the beats play on a timer while the stage is on screen,
 * then hold on the last one and start again. Reduced motion: the last beat, still.
 */
export function useBeatLoop(beats: number, active: boolean, reduced: boolean) {
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    if (reduced) {
      setBeat(beats - 1)
      return
    }
    if (!active) return
    const t = window.setTimeout(() => setBeat((b) => (b + 1) % beats), beat === beats - 1 ? 3200 : beat === 0 ? 1800 : 1500)
    return () => window.clearTimeout(t)
  }, [active, reduced, beat, beats])
  return beat
}
