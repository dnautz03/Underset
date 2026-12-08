# Premium website experience — audit, direction, plan

Branch: `claude/quirky-goodall-xzhtwn`. Scope: the website only (`site/`). The desktop app was read, not changed.

## 1. Audit (before)

- **Stack**: Vite 8, React 19, Tailwind 4, Motion 14 (`m` + `LazyMotion`, features loaded after paint), lucide icons. Prerendered at build time, then hydrated. Cloudflare static assets. No other animation library.
- **Page**: Hero (digging → mixing switch, colour wave, SignalDeck canvas) → Problem/Solution ("Your favourite DJ. Hundreds of sets. One search." + the DJ → tracklist story) → Features (a tracklist of six rows) → How it works → Final CTA (spinning record) → FAQ → Footer.
- **Design system** (`DESIGN.md`, "Underground Signal"): night `#0B0C0A`, one accent acid `#C8FF2E`; Archivo 125% display, Instrument Sans body, Poppins labels, JetBrains Mono for data; `.plate` backings over the page-wide signal grid; one authored moment per section.
- **The DJ → tracklist animation** (`DjToTracklist.tsx`): a step machine on a timer (`useStory`), only while in view. Months fill, arrows draw (`pathLength` + dashoffset), rows enter from the left (`x: -14`, `EASE`), filtered rows get an acid strike then collapse. Its language — rows stepping in, acid as the "signal", hairline grooves, 124 BPM details — is the base for everything new.
- **Download**: a platform-aware CTA (set before first paint) → install guide → `releases/latest/download/…`. Unchanged.
- **SEO**: title, description, OG/Twitter, JSON-LD (SoftwareApplication, WebSite, FAQPage), sitemap, llms.txt.
- **Gap**: the page described v0.3 (search + TXT). v0.6.0 ships a library, crates, Hidden Gems, Discovery Mode, My Feed, Release Radar, DNA, five export formats and self-updates.

### What the app really does (from `underset-source` 0.6.0)

| Feature | Facts used on the site |
|---|---|
| Hidden Gems | Gem Score 0–100 from *your* history: rarity (35%), DJ diversity (25%), followed/searched DJ (20%), freshness (10%), taste (10%). One-line reason, e.g. "Played by 1 DJ you follow, seen in only 1 set in your history." Rarity is local, never global. |
| Discovery Mode | One track at a time; it *is* Hidden Gems when opened from the sidebar. Artwork carousel, Previous · Crate · Like · Listened · Next, keys L / C / M / I / ← →. **No audio**: Spotify / SoundCloud / Apple Music chips. |
| Crates | User-named. Export a list or crate as **TXT, CSV, TSV, JSON, HTML**. The code says explicitly it does **not** write M3U (no audio files). |
| Release Radar | Unidentified → Awaiting release → Released. Re-reads the tracklist; looks identified tracks up on Apple Music; "Possible release on Apple Music … It's this one / Not it". Checks at start-up (if >12 h) and every 6 h **while the app runs**. |
| My Feed | Follow DJs; new sets, "ID identified", "Possible release". Same cadence as the radar. |
| DNA | Monthly discovered vs saved, top DJs/labels/genres, personality after 25 saved tracks ("The Hidden Gem Hunter", …). |
| Privacy | "No account and no tracking. Your library never leaves this computer." Network: 1001Tracklists (8 s pacing), Apple iTunes Search (artist + title only, can be turned off), GitHub update manifest. |
| Player | **There is no music player.** The collapsible element is the sidebar (68 px ↔ 236 px, opens on hover). The brief's "Collapsible Music Player" was therefore not built; the stage's sidebar shows the real collapsible sidebar instead. |

## 2. Creative direction

**"One track's journey."** The search hands you a clean list; from there a single track — *Kaelo – Undertow* — is the protagonist: it is found as a gem, lands on the Discovery card, gets liked and crated, and arrives in *Afterhours*. Its artist's next, unreleased track is what the radar catches. One object moving through the app makes the features read as one workflow, not a list.

- Visual: the existing system, unchanged. The product stage is the app's own layout (collapsed sidebar, page header, rows) rebuilt in HTML in the site's palette, with the app's monogram artwork palette. No new colours, no gradients, no glass, no glow.
- Composition: varied on purpose — sticky split for the story, a wide split for Track Intelligence, an inverted band for DNA, a headline-first layout for the feed, a typographic ledger for privacy.
- Motion: anticipation and payoff in small things (the heart squashes before it pops, counters bump, the score diamond turns in), never on paragraphs. Springs settle without wobble.

Research note: the reference sites (Apple, Revolut, Duolingo, Linear, Raycast, Stripe, Teenage Engineering, Ableton…) were not opened in this session. The principles applied — one message per scene, sticky product stage with native scroll, progressive disclosure, shared-element continuity, spring feedback with restraint — come from established knowledge of those sites, not from fresh study.

## 3. Plan → what was built

| Area | Files |
|---|---|
| Motion tokens | `src/lib/motion.ts` |
| Example data (app-shaped) | `src/lib/story-data.ts` |
| Story layout + chapter nav | `src/components/sections/Story.tsx` |
| Scroll → chapter/beat, phone loop | `src/components/story/useStory.ts` |
| Stage + scenes | `src/components/story/Stage.tsx`, `parts.tsx`, `Artwork.tsx`, `chapters.ts`, `scenes/{Gems,Discovery,Crates,Radar}Scene.tsx` |
| Secondary features | `sections/TrackIntelligence.tsx`, `DjDna.tsx`, `FollowFeed.tsx` |
| Updated | `App.tsx` (order), `FinalCta.tsx`, `Footer.tsx`, `lib/faq.ts`, `index.html`, `vite.config.ts` (title, description, JSON-LD), `public/llms.txt`, `index.css` (radar keyframes), `DESIGN.md` |
| Hooks | `src/lib/use-media.ts` (`useMedia`, `useHydrated`, `useIdle`) |

Dependencies added: **none** (Motion already covers layout/shared-element, scroll and springs).

Later removed at the owner's request to shorten the page: "Built for the diggers" (Features) and "Your discoveries stay yours" (Local-first). Privacy facts remain in the FAQ.

## 4. Acceptance criteria and results

| Criterion | Result |
|---|---|
| Production build, type check, tests | `npm run build` ✓ · `tsc` ✓ · `npm test` 10/10 ✓ · `check:worker` ✓ |
| No console errors (desktop, phone, reduced motion) | ✓ none in Chromium |
| Native scroll, no hijack; reverse scroll | ✓ forward and reverse screenshots of all 14 states match (radar differs only by its rotating sweep, ~0.1% px) |
| Stage pinned through the last beat | ✓ (stage top 131 px at "Released", 1440×900) |
| No horizontal overflow 320–1920 px | ✓ scrollWidth = viewport at 320, 360, 390, 768, 1024, 1280, 1920 |
| CLS | 0 on load; ≤ 0.003 after scrolling the whole story |
| LCP (local preview, no network throttling) | desktop ≈ 0.4–0.5 s; phone with 4× CPU throttle ≈ 0.9–1.7 s (noisy) |
| Main-thread long tasks on load | desktop 220–300 ms (was 144); phone 4× CPU ≈ 1.0 s (was 0.7 s) |
| Content in HTML | ✓ all chapter headlines/copy prerendered; heading order h1 → h2 → h3 |
| Download links | ✓ `.exe` and `.dmg` redirect to the v0.6.0 assets |

Not verified: real Safari / iOS (only Chromium with iPhone emulation was available), Lighthouse (not installable in this environment), INP on real devices, real GPU frame rates (headless rendering is software-only).
