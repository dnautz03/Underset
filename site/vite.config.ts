import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath, URL } from 'node:url'
import { FAQ } from './src/lib/faq'
import { FEATURES } from './src/lib/features'

const alias = { '@': fileURLToPath(new URL('./src', import.meta.url)) }

/**
 * Hosting:
 * - Cloudflare Pages (default): site served from the root, base "/".
 * - GitHub Pages: build with BASE_PATH=/Underset/.
 * SITE_URL sets the public address used for canonical/og:url, absolute
 * share-image URLs and sitemap.xml (defaults to https://underset.dev).
 */
const base = process.env.BASE_PATH ?? '/'
// Live address; override with SITE_URL if the site ever moves.
const siteUrl = (process.env.SITE_URL ?? 'https://underset.dev').replace(/\/+$/, '')

const TITLE = 'Underset — Free DJ Tracklist Finder & Music Discovery App'
const GUIDE_TITLE = 'Install Underset — Windows & macOS guide'
const GUIDE_DESCRIPTION = 'What the Windows and macOS warnings mean, and how to open Underset in a minute.'
const TRY_TITLE = 'Try Underset — See every set a DJ played'
const TRY_DESCRIPTION = 'Type a DJ and a period and see every set they played, with how many tracks are identified. Works on your phone.'
const PRIVACY_TITLE = 'Privacy Policy — Underset'
const PRIVACY_DESCRIPTION = 'What Underset and underset.dev collect, why, and how to change your choice.'
const pages = {
  main: fileURLToPath(new URL('./index.html', import.meta.url)),
  download: fileURLToPath(new URL('./download/index.html', import.meta.url)),
  try: fileURLToPath(new URL('./try/index.html', import.meta.url)),
  privacy: fileURLToPath(new URL('./privacy/index.html', import.meta.url)),
  // One page per feature (lib/features.ts); each has its features/<slug>/index.html
  ...Object.fromEntries(FEATURES.map((f) => [`feature-${f.slug}`, fileURLToPath(new URL(`./features/${f.slug}/index.html`, import.meta.url))])),
}
const SHARE_DESCRIPTION = 'Every track your favourite DJs play, in one clean list. Then the rare ones, your crates and the unreleased ones. Free for Windows and Mac.'

/** The share image (scripts/og/: UNDERSET over the record). */
const OG_IMAGE = 'og.jpg'
const OG_ALT = 'UNDERSET, above the Underset record: an acid-green label reading Less digging · More mixing.'
const ORG_ID = `${siteUrl}${base}#organization`
const APP_ID = `${siteUrl}${base}#app`

/** Every public page, for the sitemap. The download guide's ?os= variants share its canonical. */
const SITEMAP_PATHS = ['', ...FEATURES.map((f) => `features/${f.slug}/`), 'try/', 'download/', 'privacy/']

/**
 * robots.txt. Search engines and AI assistants (their crawlers, search indexes and
 * on-demand fetchers) are all welcome on every page: being read and cited is the point.
 * Kept out: /api/ (the live preview's backend: every call costs a request to 1001Tracklists,
 * which the site paces for all visitors together) and /film/ (thousands of scroll-film
 * frames, fetched by the pages themselves; nothing to read there).
 * A crawler named in a group follows only that group, so each repeats the same rules.
 */
const AI_AGENTS = [
  // OpenAI: training, ChatGPT search, links opened in ChatGPT
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  // Anthropic: training, Claude search, links opened in Claude
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  // Perplexity
  'PerplexityBot', 'Perplexity-User',
  // Google Gemini and AI Overviews (Google-Extended), Apple Intelligence, Microsoft Copilot (Bingbot)
  'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot',
  // Others that answer questions from the web
  'DuckAssistBot', 'MistralAI-User', 'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'Amazonbot', 'YouBot', 'cohere-ai', 'CCBot',
]
function robotsTxt() {
  const rules = ['Allow: /', `Disallow: ${base}api/`, `Disallow: ${base}film/`]
  return [
    '# underset.dev: Underset, a free desktop app that finds the tracks DJs play.',
    '# Search engines and AI assistants are welcome to read, index and cite every page.',
    `# A summary for language models: ${siteUrl}${base}llms.txt`,
    '',
    'User-agent: *',
    ...rules,
    '',
    ...AI_AGENTS.map((a) => `User-agent: ${a}`),
    ...rules,
    '',
    ...(siteUrl ? [`Sitemap: ${siteUrl}${base}sitemap.xml`] : []),
    '',
  ].join('\n')
}

function sitemapXml() {
  const lastmod = new Date().toISOString().slice(0, 10)
  const url = (path: string) => {
    const loc = `${siteUrl}${base}${path}`
    // the share image belongs to the home page in image search
    const image = path === '' ? `\n    <image:image><image:loc>${siteUrl}${base}${OG_IMAGE}</image:loc></image:image>` : ''
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>${image}\n  </url>`
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...SITEMAP_PATHS.map(url),
    '</urlset>',
    '',
  ].join('\n')
}

// Preload the display font so the hero headline paints in its real face sooner.
function preloadDisplayFont(): Plugin {
  return {
    name: 'preload-display-font',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const file = Object.keys(ctx.bundle ?? {}).find((f) => /archivo-.*\.woff2$/.test(f))
        if (!file) return []
        return [
          {
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `${ctx.server ? '/' : base}${file}`, crossorigin: '' },
            injectTo: 'head-prepend',
          },
        ]
      },
    },
  }
}

// Social sharing tags, structured data, canonical, robots.txt and sitemap.xml.
function seo(): Plugin {
  const abs = (path: string) => (siteUrl ? `${siteUrl}${base}${path}` : `${base}${path}`)
  return {
    name: 'seo',
    transformIndexHtml(html, ctx) {
      const feature = FEATURES.find((f) => ctx.path.includes(`/features/${f.slug}/`))
      const guide = !feature && ctx.path.includes('download')
      const tryPage = !feature && ctx.path.includes('try')
      const privacy = !feature && ctx.path.includes('privacy')
      const path = feature ? `features/${feature.slug}/` : guide ? 'download/' : tryPage ? 'try/' : privacy ? 'privacy/' : ''
      const title = feature ? `${feature.name} — Underset` : guide ? GUIDE_TITLE : tryPage ? TRY_TITLE : privacy ? PRIVACY_TITLE : TITLE
      const description = feature ? feature.description : guide ? GUIDE_DESCRIPTION : tryPage ? TRY_DESCRIPTION : privacy ? PRIVACY_DESCRIPTION : SHARE_DESCRIPTION
      const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' })
      const tags: HtmlTagDescriptor[] = [
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }, injectTo: 'head' },
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: 'Underset' }),
        meta({ property: 'og:title', content: title }),
        meta({ property: 'og:description', content: description }),
        meta({ property: 'og:image', content: abs(OG_IMAGE) }),
        meta({ property: 'og:image:type', content: 'image/jpeg' }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ property: 'og:image:alt', content: OG_ALT }),
        meta({ property: 'og:locale', content: 'en_US' }),
        meta({ name: 'twitter:card', content: 'summary_large_image' }),
        meta({ name: 'twitter:title', content: title }),
        meta({ name: 'twitter:description', content: description }),
        meta({ name: 'twitter:image', content: abs(OG_IMAGE) }),
        meta({ name: 'twitter:image:alt', content: OG_ALT }),
      ]
      // Structured data: what the app is (no ratings: we don't invent any) + the FAQ
      const app = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': APP_ID,
        name: 'Underset',
        alternateName: ['Underset app', 'Underset DJ tracklist finder'],
        description:
          'Free desktop app that finds the tracks a DJ played in their sets over a chosen period, from public tracklists on 1001Tracklists. Removes IDs and duplicates, ranks the rarest tracks in your history (Hidden Gems), goes through them one by one (Discovery Mode), keeps likes and crates in a local library, follows DJs, watches unreleased tracks (Release Radar), and exports TXT, CSV, TSV, JSON or HTML.',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Windows 10, Windows 11, macOS 14 or later',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        downloadUrl: 'https://github.com/dnautz03/Underset/releases/latest',
        url: siteUrl ? `${siteUrl}${base}` : undefined,
        image: abs(OG_IMAGE),
        publisher: { '@id': ORG_ID },
        featureList: FEATURES.map((f) => `${f.name}: ${f.description.replace(/ Free for Windows and Mac\.$/, '')}`),
        sameAs: ['https://github.com/dnautz03/Underset'],
      }
      // Tells Google the site's name ("Underset") for the search result header
      const site = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${siteUrl}${base}#website`,
        name: 'Underset',
        publisher: { '@id': ORG_ID },
        inLanguage: 'en',
        alternateName: ['Underset app', 'Underset DJ tracklist finder'],
        url: siteUrl ? `${siteUrl}${base}` : undefined,
      }
      const faq = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      }
      // Who makes it: one entity that every page points to (what AI answers and Knowledge
      // Panels attach facts to)
      const org = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': ORG_ID,
        name: 'Underset',
        url: `${siteUrl}${base}`,
        logo: abs('apple-touch-icon.png'),
        sameAs: ['https://github.com/dnautz03/Underset', 'https://www.tiktok.com/@undersetapp'],
      }
      // Every other page: what it is, where it sits, and that it is about the app
      const pageUrl = `${siteUrl}${base}${path}`
      const webPage = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${pageUrl}#page`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: { '@id': `${siteUrl}${base}#website` },
        about: { '@id': APP_ID },
        primaryImageOfPage: abs(OG_IMAGE),
      }
      const crumbs = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Underset', item: `${siteUrl}${base}` },
          { '@type': 'ListItem', position: 2, name: feature ? feature.name : title.split(' — ')[0], item: pageUrl },
        ],
      }
      const home = !(feature || guide || tryPage || privacy)
      for (const data of home ? [org, site, app, faq] : [org, webPage, crumbs, app]) {
        tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(data), injectTo: 'head' })
      }
      if (siteUrl) {
        tags.push({ tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}${base}${path}` }, injectTo: 'head' })
        tags.push(meta({ property: 'og:url', content: `${siteUrl}${base}${path}` }))
      }
      // the page's own description comes from the same place as its share text
      const out = html.replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" />`)
      return { html: out, tags }
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() })
      if (siteUrl) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() })
    },
  }
}

export default defineConfig(({ mode }) => {
  // `npm run build:local` → one self-contained preview/index.html
  // that opens with a double-click (file://), no server needed.
  if (mode === 'standalone') {
    return {
      base: './',
      publicDir: false,
      resolve: { alias },
      plugins: [react(), tailwindcss(), viteSingleFile()],
      build: { outDir: 'preview', emptyOutDir: true },
    }
  }
  return {
    base,
    resolve: { alias },
    plugins: [react(), tailwindcss(), preloadDisplayFont(), seo()],
    build: { rollupOptions: { input: pages } },
  }
})
