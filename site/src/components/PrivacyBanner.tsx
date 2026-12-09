import { useEffect, useState } from 'react'
import { allow, refuse, startIfAllowed } from '@/lib/analytics'
import { CONFIG, OPEN_EVENT, PRIVACY_URL, readChoice } from '@/lib/privacy'

/**
 * The one privacy choice on underset.dev: usage analytics + session replay together.
 * Shown only on a build that has a PostHog token, only after the page has loaded (never in
 * the prerendered HTML), and only until the visitor chooses. "No thanks" weighs exactly as
 * much as "Accept". The footer's "Privacy settings" opens it again.
 */
export function PrivacyBanner() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!CONFIG) return
    startIfAllowed()
    if (readChoice() === null) setOpen(true)
    const reopen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, reopen)
    return () => window.removeEventListener(OPEN_EVENT, reopen)
  }, [])

  if (!open) return null
  const choose = (yes: boolean) => {
    setOpen(false)
    if (yes) void allow()
    else refuse()
  }
  const button =
    'inline-flex h-11 flex-1 items-center justify-center rounded-full border border-groove bg-night px-5 text-sm font-semibold text-bone transition-colors hover:border-dust active:scale-[0.97]'
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="privacy-title"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[34rem] rounded-2xl border border-groove bg-deck p-5 sm:bottom-5 sm:p-6"
    >
      <p id="privacy-title" className="font-semibold text-bone">
        Help make this site better?
      </p>
      <p className="mt-2 text-sm leading-relaxed text-dust">
        With your OK, we count page visits and record anonymous replays of how the page is used. Everything you type and
        the live preview’s results are hidden. Nothing is loaded or stored until you choose.{' '}
        <a href={PRIVACY_URL} className="text-bone underline decoration-groove underline-offset-4 hover:decoration-acid">
          Privacy Policy
        </a>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" className={button} onClick={() => choose(true)}>
          Accept
        </button>
        <button type="button" className={button} onClick={() => choose(false)}>
          No thanks
        </button>
      </div>
    </div>
  )
}
