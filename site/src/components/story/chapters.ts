/** The four chapters of the product story, in scroll order. Copy lives here so the
 *  desktop (sticky) and phone (stacked) layouts read from one place. */
export type ChapterKey = 'gems' | 'discovery' | 'crates' | 'radar'

export type Chapter = {
  key: ChapterKey
  label: string
  title: string
  copy: string
  detail: string
  /** scroll beats inside the chapter (desktop) or loop steps (phones) */
  beats: number
  /** which sidebar entry the app has open */
  nav: 'gems' | 'after' | 'radar'
}

export const CHAPTERS: Chapter[] = [
  {
    key: 'gems',
    label: 'Hidden Gems',
    title: 'Beyond the obvious.',
    copy: "The best tracks aren't always the most played.",
    detail:
      'Every track you find gets a Gem Score from your own history: how rarely it turns up, how many DJs play it, and whether a DJ you follow does. Each one comes with the reason it scored.',
    beats: 3,
    nav: 'gems',
  },
  {
    key: 'discovery',
    label: 'Discovery Mode',
    title: 'Listen. Decide. Next.',
    copy: 'Your next favourite track is one listen away.',
    detail:
      'One track at a time, rarest first. Open it on Spotify, SoundCloud or Apple Music, then like it, crate it or move on. Your keyboard works too: L, C, →.',
    beats: 4,
    nav: 'gems',
  },
  {
    key: 'crates',
    label: 'Crates',
    title: 'Your music. Your crates.',
    copy: 'Turn discoveries into your next set.',
    detail:
      'Name your crates the way you play. Export any crate as TXT, CSV, TSV, JSON or HTML: a track list you can take anywhere.',
    beats: 3,
    nav: 'after',
  },
  {
    key: 'radar',
    label: 'Release Radar',
    title: 'Be there when it drops.',
    copy: 'Never lose track of an unreleased gem.',
    detail:
      'Put IDs and unreleased tracks on the radar. While Underset is open, it re-reads their tracklists and looks them up on Apple Music. When a match turns up, you confirm it.',
    beats: 4,
    nav: 'radar',
  },
]
