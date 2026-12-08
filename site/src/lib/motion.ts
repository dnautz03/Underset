/**
 * Motion tokens. One place for the curves, springs and timings the page uses,
 * so every scene moves with the same hand. See DESIGN.md → Motion.
 *
 *   scroll  → which scene and which beat of it is on screen (useStoryProgress)
 *   time    → small feedback inside a beat (a heart pop, a counter bump)
 *   hover   → CSS transitions only
 */
export const EASE = [0.16, 1, 0.3, 1] as const // ease-out-expo: entrances
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const // things that travel across the stage

export const SPRING = {
  /** Layout moves and shared elements: settles fast, no wobble. */
  glide: { type: 'spring', stiffness: 260, damping: 32, mass: 1 },
  /** Cards and panels arriving: a hint of overshoot. */
  soft: { type: 'spring', stiffness: 320, damping: 26 },
  /** Feedback: a heart, a counter, a badge. Small overshoot, quick. */
  pop: { type: 'spring', stiffness: 520, damping: 16 },
} as const

export const DUR = { fast: 0.3, base: 0.55, scene: 0.7 } as const
export const STAGGER = 0.06

/** A row that steps in from the left: the tracklist entrance used across the page. */
export const rowIn = (i: number) => ({
  initial: { opacity: 0, x: -14 },
  animate: { opacity: 1, x: 0 },
  transition: { duration: DUR.base, ease: EASE, delay: i * STAGGER },
})
