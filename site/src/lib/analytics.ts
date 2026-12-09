/**
 * Usage analytics and session replay on underset.dev (PostHog), only with the visitor's yes.
 *
 * - posthog-js and its recorder are bundled (no scripts from other hosts) and downloaded as a
 *   separate chunk only after consent: the first visit loads nothing of it.
 * - No autocapture, no heatmaps, no dead-click or console capture, no network bodies or headers.
 *   Events: $pageview / $pageleave (address without query string), and download_clicked.
 * - Replay masks every input. The live preview at /try/ (form and results) is marked
 *   ph-no-capture, so a recording shows an empty block there: DJ names never leave the page.
 * - No person profiles (person_profiles: 'never'). The project must also have
 *   "Discard client IP data" turned on (docs/posthog-integration.md in the app repository).
 * - Saying no later stops recording and sending at once, and removes PostHog's cookie and
 *   storage from this browser.
 */
import { CONFIG, OPEN_EVENT, cleanEvent, readChoice, saveChoice } from './privacy'

type PostHog = typeof import('posthog-js').default
let client: PostHog | null = null
let loading: Promise<PostHog | null> | null = null

async function load(): Promise<PostHog | null> {
  if (!CONFIG) return null
  if (!loading) {
    loading = (async () => {
      const [{ default: posthog }] = await Promise.all([
        import('posthog-js'),
        import('posthog-js/dist/posthog-recorder'), // the replay recorder, bundled instead of fetched
      ])
      posthog.init(CONFIG.token, {
        api_host: CONFIG.host,
        person_profiles: 'never',
        disable_external_dependency_loading: true,
        autocapture: false,
        capture_pageview: false, // sent below, with a clean address
        capture_pageleave: true,
        capture_heatmaps: false,
        capture_dead_clicks: false,
        capture_exceptions: false,
        rageclick: false,
        disable_surveys: true,
        disable_product_tours: true,
        disable_conversations: true,
        disable_web_experiments: true,
        advanced_disable_feature_flags: true,
        enable_recording_console_log: false,
        session_recording: {
          maskAllInputs: true,
          maskTextSelector: '.ph-mask',
          recordHeaders: false,
          recordBody: false,
        },
        before_send: (event) => {
          // The last word: nothing leaves (events or replay data) unless the saved choice is yes.
          // Covers what the SDK flushes on its own after "No thanks" (buffered replay data).
          if (readChoice() !== true) return null
          const clean = cleanEvent(event)
          if (clean?.properties) clean.properties.$geoip_disable = true // no location lookup from the IP
          return clean
        },
      })
      client = posthog
      return posthog
    })().catch(() => null)
  }
  return loading
}

/** On every page: start only if the visitor already said yes (on this or an earlier visit). */
export function startIfAllowed(): void {
  if (readChoice() !== true) return
  void load().then((ph) => {
    ph?.capture('$pageview')
    trackDownloads()
  })
}

export async function allow(): Promise<void> {
  saveChoice(true)
  const ph = await load()
  if (!ph) return
  ph.set_config({ disable_persistence: false })
  ph.opt_in_capturing({ captureEventName: false })
  ph.startSessionRecording()
  ph.capture('$pageview') // from the yes on; nothing from before it
  trackDownloads()
}

export function refuse(): void {
  saveChoice(false) // from here on before_send drops everything
  if (client) {
    client.opt_out_capturing()
    client.stopSessionRecording()
    client.reset()
    client.set_config({ disable_persistence: true }) // so it doesn't write its cookie back
  }
  forgetStorage()
}

/** PostHog's own keys (ph_<token>_posthog and friends) in cookies and storage. */
function forgetStorage(): void {
  try {
    for (const store of [localStorage, sessionStorage]) {
      for (const k of Object.keys(store)) if (k.startsWith('ph_') || k.startsWith('__ph')) store.removeItem(k)
    }
  } catch {
    /* storage blocked: nothing was stored either */
  }
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0].trim()
    if (name.startsWith('ph_')) {
      for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname.replace(/^www\./, '')}`]) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`
      }
    }
  }
}

let listening = false
/** Which installer people pick (windows / mac). Nothing else about the click is sent. */
function trackDownloads(): void {
  if (listening) return
  listening = true
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || !client) return
      const href = a.getAttribute('href') ?? ''
      const os = /Underset-Setup\.exe|[?&]os=windows/.test(href) ? 'windows' : /\.dmg|[?&]os=mac/.test(href) ? 'mac' : null
      if (os) client.capture('download_clicked', { os })
    },
    { capture: true },
  )
}

export function openPrivacySettings(): void {
  window.dispatchEvent(new Event(OPEN_EVENT))
}
