/**
 * The one list of product features. The nav, the homepage showcases, the footer,
 * the /features/<slug>/ pages and the build (vite.config.ts, prerender) all read it.
 * To add a feature: add an entry here and a features/<slug>/index.html (copy one).
 */
export type Feature = {
  slug: string
  name: string
  /** The one line under the name on the homepage and its page. */
  line: string
  /** Short description for the page's <meta>. Facts only (Underset 0.6.x). */
  description: string
}

export const FEATURES: Feature[] = [
  {
    slug: 'discovery-mode',
    name: 'Discovery Mode',
    line: 'More powerful. More personal. More Underset.',
    description: 'Go through the tracks your favourite DJs played, one at a time: like it, crate it, mark it listened, next. Free for Windows and Mac.',
  },
  {
    slug: 'hidden-gems',
    name: 'Hidden Gems',
    line: 'Not everything worth finding is easy to find.',
    description: 'The rarest tracks in your history first, each with a 0–100 Gem Score and a one-line reason, worked out from the sets you read. Free for Windows and Mac.',
  },
  {
    slug: 'release-radar',
    name: 'Release Radar',
    line: 'Ahead of the crowd.',
    description: 'Watch the IDs and unreleased tracks your favourite DJs play, from unidentified to awaiting release to released. Free for Windows and Mac.',
  },
  {
    slug: 'crates',
    name: 'Crates',
    line: 'Collected by you. Curated by instinct.',
    description: 'Sort the tracks you find into crates of your own, with likes, notes and tags, and export any crate as TXT, CSV, TSV, JSON or HTML. Free for Windows and Mac.',
  },
  {
    slug: 'dj-dna',
    name: 'DJ DNA',
    line: 'Your taste. Your signature.',
    description: 'How you dig, month by month: tracks discovered and kept, top DJs, labels and genres, and your personality. Worked out on your own computer. Free for Windows and Mac.',
  },
]

export const featureUrl = (slug: string) => `${import.meta.env?.BASE_URL ?? '/'}features/${slug}/`
export const featureBySlug = (slug: string) => FEATURES.find((f) => f.slug === slug)
