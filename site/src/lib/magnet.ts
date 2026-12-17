/**
 * The site's buttons lean a little toward the pointer, as on the first underset.dev, but quieter:
 * a few pixels at most. One listener for the whole page: any element with the class "magnet" takes
 * part (the button helpers in components/brand/Actions add it). Mouse only, never with reduced
 * motion. The offset goes in --mx / --my, which .magnet turns into `translate`, so it never fights
 * the press (`scale`).
 */
const STRENGTH = 0.14
const MAX = 5

let installed = false

export function installMagnet() {
  if (installed || typeof window === 'undefined') return
  installed = true
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  const off = new WeakMap<HTMLElement, { x: number; y: number }>()
  let current: HTMLElement | null = null

  const release = (el: HTMLElement) => {
    el.style.removeProperty('--mx')
    el.style.removeProperty('--my')
    off.delete(el)
  }

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !fine.matches || calm.matches) return
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.magnet') ?? null
      if (current && current !== el) release(current)
      current = el
      if (!el) return
      // measure from where the button rests, not from where it has been pulled to
      const o = off.get(el) ?? { x: 0, y: 0 }
      const r = el.getBoundingClientRect()
      const cx = r.left - o.x + r.width / 2
      const cy = r.top - o.y + r.height / 2
      const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v))
      const x = clamp((e.clientX - cx) * STRENGTH)
      const y = clamp((e.clientY - cy) * STRENGTH)
      off.set(el, { x, y })
      el.style.setProperty('--mx', `${x.toFixed(2)}px`)
      el.style.setProperty('--my', `${y.toFixed(2)}px`)
    },
    { passive: true },
  )
  // leaving the window, or the page hidden: everything back to rest
  const all = () => {
    if (current) release(current)
    current = null
  }
  document.documentElement.addEventListener('pointerleave', all)
  window.addEventListener('blur', all)
}
