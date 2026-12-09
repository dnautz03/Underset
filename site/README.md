# Underset — landing page

Marketing site for Underset. Static, built with Vite + React + Tailwind + Motion.

## Preview without a server

Open `preview/index.html` with a double-click. It is one self-contained file
(scripts, styles and fonts inlined), so it works from `file://`.

Rebuild it after changes:

```bash
npm install
npm run build:local
```

## Develop

```bash
npm run dev
```

## Deploy: Cloudflare (Workers Builds, static assets)

Connect the repo `dnautz03/Underset` in Cloudflare → Workers & Pages → Create → Import a repository.

| Setting | Value |
|---|---|
| Project name | `underset` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (default) |
| Non-production branch deploy command | default |
| Root directory / Path (advanced) | `site` |
| Build variable (optional) | `SITE_URL` — only needed to override the default `https://underset.dev` |

`wrangler.jsonc` tells Cloudflare to serve `dist/` as static assets (no server code).
Node 22 comes from `.nvmrc`. `public/_headers` sets long caching for hashed assets and
basic security headers. Branches other than `main` get preview URLs.

`SITE_URL` adds the canonical URL, absolute share-image URLs and `sitemap.xml`.

## Analytics and session replay (PostHog, optional)

Off until the visitor says yes in the banner (one choice for both). Without a token the banner
never shows and nothing of PostHog is loaded. Code: `src/lib/privacy.ts` (the choice, URL
cleaning), `src/lib/analytics.ts` (the SDK, loaded only after a yes), `src/components/PrivacyBanner.tsx`.
The policy is `/privacy/` (`src/PrivacyPage.tsx`): update it with any change to what is collected,
and raise `CONSENT_VERSION` so everyone is asked again.

| Build variable | Value |
|---|---|
| `VITE_POSTHOG_TOKEN` | the project's public token (`phc_…`), never a personal API key |
| `VITE_POSTHOG_HOST` | `https://eu.i.posthog.com` |

- Bundled SDK and recorder, no scripts from other hosts; no autocapture, heatmaps or console capture.
- Addresses keep only their path (no `?…`), referrers only their site, campaign tags are dropped.
- Replay masks every input; mark anything else private with `ph-no-capture` (left out of
  recordings) or `ph-mask` (text masked). The live preview's form and results use `ph-no-capture`.
- "No thanks" (also later, via "Privacy settings" in the footer) stops sending at once and removes
  PostHog's cookie and storage; `before_send` drops anything sent without a saved yes.
- Branch previews (`*.workers.dev`) also get the variables: filter them out in PostHog with `$host`.
After adding a custom domain, update `SITE_URL` and redeploy.

## Production build

```bash
npm run build
```

Output goes to `dist/`, served from the site root. The build prerenders the page into
`dist/index.html`. For GitHub Pages instead, build with `BASE_PATH=/Underset/`.

Fonts in `src/fonts/` are trimmed copies; regenerate them with `scripts/fonts.sh`
(needs `pip install fonttools brotli`). The share image is `public/og.png` (1200 × 630).

Design rules live in [DESIGN.md](DESIGN.md).
