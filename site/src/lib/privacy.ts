/**
 * The visitor's privacy choice, and what may leave the page. No PostHog code here: this file is
 * safe to import everywhere (and in Node tests). The SDK itself lives in ./analytics.ts and is
 * only downloaded after a "yes".
 *
 * One choice covers both usage analytics and session replay (decided 2026-12-09). Until the
 * visitor says yes, nothing is loaded, nothing is stored except the choice, and no cookie is set.
 */

export const CONSENT_KEY = 'underset-privacy'
/** Raise when what the site collects changes: everyone is asked again. */
export const CONSENT_VERSION = 1
export const PRIVACY_URL = `${import.meta.env?.BASE_URL ?? '/'}privacy/`
/** Fired on window to open the choice again (footer "Privacy settings"). */
export const OPEN_EVENT = 'underset:privacy-settings'

export interface Choice {
  v: number
  analytics: boolean
  at: string // YYYY-MM-DD
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function store(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null // storage blocked: treated as "not decided", and nothing loads
  }
}

/** true / false once decided (for the current version); null = ask. */
export function readChoice(s: Store | null = store()): boolean | null {
  try {
    const raw = s?.getItem(CONSENT_KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as Partial<Choice>
    return c.v === CONSENT_VERSION && typeof c.analytics === 'boolean' ? c.analytics : null
  } catch {
    return null
  }
}

export function saveChoice(analytics: boolean, s: Store | null = store(), today = new Date()): void {
  const c: Choice = { v: CONSENT_VERSION, analytics, at: today.toISOString().slice(0, 10) }
  try {
    s?.setItem(CONSENT_KEY, JSON.stringify(c))
  } catch {
    /* storage blocked: the choice holds for this page only */
  }
}

// ------------------------------------------------------------------ configuration (build time)
const ALLOWED_HOSTS = new Set(['https://eu.i.posthog.com', 'https://us.i.posthog.com'])

export interface Config {
  token: string
  host: string
}

/** Only a public project token (phc_) and PostHog's own EU/US hosts. Anything else: no analytics. */
export function makeConfig(token: unknown, host: unknown): Config | null {
  const t = typeof token === 'string' ? token.trim() : ''
  const h = typeof host === 'string' ? host.trim().replace(/\/+$/, '') : ''
  if (!/^phc_[A-Za-z0-9_-]{20,80}$/.test(t) || !ALLOWED_HOSTS.has(h)) return null
  return { token: t, host: h }
}

export const CONFIG = makeConfig(import.meta.env?.VITE_POSTHOG_TOKEN, import.meta.env?.VITE_POSTHOG_HOST)

// ------------------------------------------------------------------ what leaves the page
/** Keep the origin and path of an address (only the origin with originOnly); drop the query and fragment. */
export function stripUrl(value: unknown, originOnly = false): unknown {
  if (typeof value !== 'string' || !value) return value
  try {
    const u = new URL(value)
    return originOnly ? u.origin : `${u.origin}${u.pathname}`
  } catch {
    return value.split(/[?#]/)[0]
  }
}

// Properties PostHog fills with an address (or part of one): $current_url, $referrer,
// $initial_current_url, $session_entry_url, ... keep only their path; referrers only their site.
const IS_URL = /(url|referrer)$/i
const IS_REFERRER = /referrer$/i
// Campaign tags and ad click IDs (utm_source, $session_entry_utm_source, gclid, ...) and the domains /
// search engines derived from the referrer are dropped.
const IS_DROPPED = /utm_|clid$|referring_domain$|search_engine$/i

type Props = Record<string, unknown>
/**
 * PostHog's before_send: addresses keep only their path (no search terms, no campaign tags),
 * the same in every $set / $set_once copy.
 */
export function cleanEvent<T extends { properties?: Props; $set?: Props; $set_once?: Props } | null>(event: T): T {
  if (!event) return event
  for (const bag of [event.properties, event.$set, event.$set_once]) {
    if (!bag) continue
    for (const k of Object.keys(bag)) {
      if (IS_DROPPED.test(k)) delete bag[k]
      else if (IS_URL.test(k)) bag[k] = stripUrl(bag[k], IS_REFERRER.test(k))
      else if (/pathname$/i.test(k) && typeof bag[k] === 'string') bag[k] = (bag[k] as string).split(/[?#]/)[0]
    }
  }
  return event
}
