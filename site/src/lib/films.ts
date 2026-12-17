/**
 * Scroll films: frame sequences rendered with Remotion (film/ at the repo root,
 * `npm run export:discovery` there) and played by <ScrollFilm>.
 *
 * Frames are WebP in public/film/<name>/<version>/<variant>/NNN.webp. The version
 * folder changes whenever the frames do, so they can be cached for good (_headers).
 * Cues are the film's lines (film/src/<film>/timeline.ts) as fractions of its length,
 * set in HTML over the canvas.
 */
export type FilmVariant = {
  dir: string
  frames: number
  width: number
  height: number
}

export type FilmCue = {
  id: string
  text: string
  /** fraction of the film where it starts to fade in, and where it is gone */
  from: number
  to: number
  place: {
    desktop: 'center' | 'bottom' | 'left'
    mobile: 'center' | 'bottom' | 'left'
  }
  /** the page's title, shown from the very top, before any scroll (an h1) */
  heading?: boolean
  /** the page's title, but it arrives with the film like any other line (an h1) */
  title?: boolean
}

export type Film = {
  name: string
  /** what the film shows, for screen readers (the canvas itself is hidden from them) */
  description: string
  desktop: FilmVariant
  mobile: FilmVariant
  cues: FilmCue[]
  /** frames (as fractions) that stand in for the film when motion is reduced; cue '' for none */
  stills: { at: number; cue: string }[]
  /** how many screens of scroll the film takes (default 20) */
  screens?: number
}

const f = (frame: number) => frame / 480 // Discovery Mode: 480 film frames at 30 fps

export const DISCOVERY_FILM: Film = {
  name: 'discovery-mode',
  description:
    'Album covers come out of the dark and run past, one at a time. One is liked, the next one is put in a crate called Afterhours, and then they all open out into a wall of covers.',
  desktop: {
    dir: '/film/discovery-mode/v2/desktop',
    frames: 480,
    width: 2560,
    height: 1440,
  },
  mobile: {
    dir: '/film/discovery-mode/v3/mobile',
    frames: 240,
    width: 1080,
    height: 1920,
  },
  cues: [
    {
      id: 'title',
      text: 'Discovery Mode',
      from: 0,
      to: f(50),
      place: { desktop: 'center', mobile: 'center' },
      heading: true,
    },
    {
      id: 'powerful',
      text: 'More powerful.',
      from: f(128),
      to: f(214),
      place: { desktop: 'bottom', mobile: 'bottom' },
    },
    {
      id: 'personal',
      text: 'More personal.',
      from: f(222),
      to: f(334),
      place: { desktop: 'left', mobile: 'bottom' },
    },
    {
      id: 'underset',
      text: 'More Underset.',
      from: f(374),
      to: f(430),
      place: { desktop: 'center', mobile: 'center' },
    },
    {
      id: 'awaits',
      text: 'Your next favourite track awaits.',
      from: f(446),
      to: 1.01,
      place: { desktop: 'center', mobile: 'center' },
    },
  ],
  stills: [
    { at: f(170), cue: 'powerful' },
    { at: f(250), cue: 'personal' },
    { at: f(318), cue: 'personal' },
    { at: f(400), cue: 'underset' },
  ],
}

const g = (frame: number) => frame / 360 // Hidden Gems: 360 film frames at 30 fps

/**
 * Hidden Gems, The Unseen (film/src/hidden-gems): one black record, one move. A macro of the
 * grooves, the record turning in the dark, then face on as light from behind finds its edge,
 * then gone. Every frame on both cuts; same pace as Discovery Mode (24 frames a screen).
 */
export const HIDDEN_GEMS_FILM: Film = {
  name: 'hidden-gems',
  description:
    'Close on the grooves of a black record, lit from the side. The camera draws back as it turns; face on, a Gem Score sticker of 73 on its label, light from behind comes through its edge in a deep green, and it recedes into the dark.',
  desktop: {
    dir: '/film/hidden-gems/v2/desktop',
    frames: 360,
    width: 2560,
    height: 1440,
  },
  mobile: {
    dir: '/film/hidden-gems/v2/mobile',
    frames: 360,
    width: 1080,
    height: 1920,
  },
  cues: [
    {
      id: 'beyond',
      text: 'Beyond the obvious.',
      from: g(116),
      to: g(172),
      place: { desktop: 'left', mobile: 'bottom' },
    },
    {
      id: 'gems',
      text: 'Hidden Gems.',
      from: g(222),
      to: g(292),
      place: { desktop: 'bottom', mobile: 'bottom' },
      title: true,
    },
    {
      id: 'statement',
      text: 'Not everything worth finding is easy to find.',
      from: g(304),
      to: 1.01,
      place: { desktop: 'center', mobile: 'center' },
    },
  ],
  stills: [
    { at: g(40), cue: '' },
    { at: g(140), cue: 'beyond' },
    { at: g(255), cue: 'gems' },
  ],
  screens: 15,
}

const r = (frame: number) => frame / 360 // Release Radar: 360 film frames at 30 fps

/**
 * Release Radar, Before the World (film/src/release-radar): one sealed sleeve, one move. Fine
 * circles in the dark and a pulse through them; the sleeve from the side; it turns to face us as a
 * light finds UNRELEASED on it; then it draws back into the dark. Every frame on both cuts.
 */
export const RELEASE_RADAR_FILM: Film = {
  name: 'release-radar',
  description:
    'Fine concentric circles in the dark, a pulse of light running out through them. A sealed black record sleeve appears from the side and turns to face us; a band of light crosses it and finds the word UNRELEASED, then it draws back into the dark.',
  desktop: {
    dir: '/film/release-radar/v1/desktop',
    frames: 360,
    width: 2560,
    height: 1440,
  },
  mobile: {
    dir: '/film/release-radar/v1/mobile',
    frames: 360,
    width: 1080,
    height: 1920,
  },
  cues: [
    {
      id: 'coming',
      text: 'Something is coming.',
      from: r(104),
      to: r(166),
      place: { desktop: 'left', mobile: 'bottom' },
    },
    {
      id: 'radar',
      text: 'Release Radar',
      from: r(226),
      to: r(292),
      place: { desktop: 'bottom', mobile: 'bottom' },
      title: true,
    },
    {
      id: 'statement',
      text: 'Ahead of the crowd.',
      from: r(304),
      to: 1.01,
      place: { desktop: 'center', mobile: 'center' },
    },
  ],
  stills: [
    { at: r(30), cue: '' },
    { at: r(140), cue: 'coming' },
    { at: r(268), cue: 'radar' },
  ],
  screens: 15,
}

const c = (frame: number) => frame / 360 // Crates: 360 film frames at 30 fps

/**
 * Crates, The Art of Curation (film/src/crates): six sleeves and one crate. They hang apart in the
 * dark, line up one by one, then go down into a black aluminium crate, back to front. Every frame
 * on both cuts.
 */
export const CRATES_FILM: Film = {
  name: 'crates',
  description:
    'Six record sleeves with abstract covers float apart in the dark, then turn square and line up one by one. The camera draws back to a black aluminium crate engraved with the Underset mark, and the sleeves go down into it, back to front, until the last one is home.',
  desktop: {
    dir: '/film/crates/v1/desktop',
    frames: 360,
    width: 2560,
    height: 1440,
  },
  mobile: {
    dir: '/film/crates/v1/mobile',
    frames: 360,
    width: 1080,
    height: 1920,
  },
  cues: [
    {
      id: 'yours',
      text: 'Make it yours.',
      from: c(112),
      to: c(166),
      place: { desktop: 'left', mobile: 'bottom' },
    },
    {
      id: 'crates',
      text: 'Crates',
      from: c(232),
      to: c(292),
      place: { desktop: 'bottom', mobile: 'bottom' },
      title: true,
    },
    {
      id: 'statement',
      text: 'Collected by you.\nCurated by instinct.',
      from: c(304),
      to: 1.01,
      place: { desktop: 'center', mobile: 'center' },
    },
  ],
  stills: [
    { at: c(30), cue: '' },
    { at: c(140), cue: 'yours' },
    { at: c(268), cue: 'crates' },
  ],
  screens: 15,
}

const d = (frame: number) => frame / 360 // DJ DNA: positions in the 360-frame film (shipped as every 2nd frame)

/**
 * DJ DNA, The Sound of You (film/src/dj-dna): one sculpture, a fingerprint of brushed titanium lines,
 * made from code. Close on a few lines, lifted and twisting; the lens draws back as they settle into
 * the print, core first; then the whole print, held; then it goes into the dark. Fine metal lines
 * are dense data, so every 2nd frame ships (180), both cuts near the size they are drawn.
 */
export const DJ_DNA_FILM: Film = {
  name: 'dj-dna',
  description:
    'A sculpture of fine brushed-titanium lines in the dark. Close up, a light crosses a few of them. The camera draws back as the lines, lifted into a twisting surface, settle one by one into a fingerprint, its core loop in the Underset acid. The whole print turns slowly in the light, then goes back into the dark.',
  desktop: {
    dir: '/film/dj-dna/v1/desktop',
    frames: 180,
    width: 2240,
    height: 1260,
  },
  mobile: {
    dir: '/film/dj-dna/v1/mobile',
    frames: 180,
    width: 810,
    height: 1440,
  },
  cues: [
    {
      id: 'alike',
      text: 'No two sound alike.',
      from: d(112),
      to: d(166),
      place: { desktop: 'left', mobile: 'bottom' },
    },
    {
      id: 'dna',
      text: 'DJ DNA',
      from: d(232),
      to: d(292),
      place: { desktop: 'bottom', mobile: 'bottom' },
      title: true,
    },
    {
      id: 'statement',
      text: 'Your taste.\nYour signature.',
      from: d(304),
      to: 1.01,
      place: { desktop: 'center', mobile: 'center' },
    },
  ],
  stills: [
    { at: d(20), cue: '' },
    { at: d(150), cue: 'alike' },
    { at: d(262), cue: 'dna' },
  ],
  screens: 15,
}
