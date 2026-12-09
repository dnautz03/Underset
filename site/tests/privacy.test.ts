// Run with: npm test. The site's privacy choice and what may leave the page (no PostHog code involved).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CONSENT_KEY, CONSENT_VERSION, cleanEvent, makeConfig, readChoice, saveChoice, stripUrl } from '../src/lib/privacy.ts'

function memory() {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m }
}

test('nothing is decided until the visitor chooses, and an old version asks again', () => {
  const s = memory()
  assert.equal(readChoice(s), null)
  saveChoice(true, s, new Date('2026-12-09T10:00:00Z'))
  assert.equal(readChoice(s), true)
  assert.deepEqual(JSON.parse(s.m.get(CONSENT_KEY)!), { v: CONSENT_VERSION, analytics: true, at: '2026-12-09' })
  saveChoice(false, s)
  assert.equal(readChoice(s), false)
  s.setItem(CONSENT_KEY, JSON.stringify({ v: CONSENT_VERSION - 1, analytics: true }))
  assert.equal(readChoice(s), null)
  s.setItem(CONSENT_KEY, '{broken')
  assert.equal(readChoice(s), null)
  assert.equal(readChoice(null), null) // storage blocked: ask, load nothing
})

test('only a public project token and PostHog EU/US hosts are accepted', () => {
  const token = 'phc_' + 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4'
  assert.deepEqual(makeConfig(token, 'https://eu.i.posthog.com/'), { token, host: 'https://eu.i.posthog.com' })
  assert.ok(makeConfig(token, 'https://us.i.posthog.com'))
  assert.equal(makeConfig('phx_' + 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4', 'https://eu.i.posthog.com'), null) // personal key
  assert.equal(makeConfig(token, 'http://eu.i.posthog.com'), null)
  assert.equal(makeConfig(token, 'https://evil.example'), null)
  assert.equal(makeConfig(undefined, undefined), null) // no token in the build: no analytics
})

test('addresses keep only their path; campaign tags and click IDs are dropped everywhere', () => {
  assert.equal(stripUrl('https://underset.dev/download/?os=mac&utm_source=tiktok#x'), 'https://underset.dev/download/')
  assert.equal(stripUrl('$direct'), '$direct')
  const e = cleanEvent({
    properties: {
      $current_url: 'https://underset.dev/try/?q=secret',
      $referrer: 'https://www.google.com/search?q=franky+rizardo',
      $session_entry_url: 'https://underset.dev/?gclid=abc',
      $pathname: '/try/?q=secret',
      $session_entry_utm_source: 'tiktok',
      utm_campaign: 'x',
      gclid: 'abc',
      $referring_domain: 'www.google.com',
      $browser: 'Chrome',
    },
    $set_once: { $initial_current_url: 'https://underset.dev/?utm_source=ig', $initial_utm_source: 'ig' },
  })!
  assert.deepEqual(e.properties, {
    $current_url: 'https://underset.dev/try/',
    $referrer: 'https://www.google.com',
    $session_entry_url: 'https://underset.dev/',
    $pathname: '/try/',
    $browser: 'Chrome',
  })
  assert.deepEqual(e.$set_once, { $initial_current_url: 'https://underset.dev/' })
  assert.equal(cleanEvent(null), null)
})
