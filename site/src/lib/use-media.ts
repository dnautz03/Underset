import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * A media query, hydration-safe: false while hydrating (the prerendered HTML has
 * no stage in it), the real value right after, and it follows resizes.
 */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** True once mounted in the browser (false during prerender and hydration). */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
}

/** True once the browser has had an idle moment after load (or after `timeout` ms). */
export function useIdle(timeout = 2500) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setIdle(true), { timeout })
      return () => w.cancelIdleCallback?.(id)
    }
    const t = window.setTimeout(() => setIdle(true), 1200) // Safari: no requestIdleCallback
    return () => window.clearTimeout(t)
  }, [timeout])
  return idle
}
