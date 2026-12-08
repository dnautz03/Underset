/**
 * Example data for the product story. Names are invented (like the rest of the
 * page); the shapes, labels and wording follow Underset 0.6.0:
 *   - Gem Score 0–100 and its one-line reason (app/discovery/gems.py)
 *   - Release Radar states (app/ui/pages.py → RadarPage)
 *   - Export formats and their descriptions (app/services/exports.py)
 *   - Feed item kinds (new set, ID identified, possible release)
 *   - DNA personalities (app/stats/dna.py)
 */

export type Track = {
  id: string
  artist: string
  title: string
  /** sets this track appears in, in your history */
  sets: number
  label?: string
  genre?: string
}

/** The monogram palette the app paints when a track has no artwork. */
export const MONOGRAM = ['#2B3A33', '#3A2E27', '#2E3340', '#3B2F38', '#2F3A2A', '#3A3527', '#283A3A', '#36303F']
export const tint = (seed: string) => MONOGRAM[[...seed].reduce((s, c) => s + c.charCodeAt(0), 0) % MONOGRAM.length]

export const GEM: Track = { id: 'undertow', artist: 'Kaelo', title: 'Undertow', sets: 1, label: 'Outer Rim', genre: 'Deep House' }

/** The clean tracklist the search produced, most played first. The gem hides near the bottom. */
export const RESULTS: Track[] = [
  { id: 'low-orbit', artist: 'Mira Kessel', title: 'Low Orbit', sets: 12 },
  { id: 'night-shift', artist: 'Oscuro & Vane', title: 'Night Shift', sets: 9 },
  { id: 'glasshouse', artist: 'Seren Moto', title: 'Glasshouse', sets: 7 },
  { id: 'paper-sun', artist: 'Juno Raas', title: 'Paper Sun', sets: 4 },
  GEM,
  { id: 'afterlight', artist: 'Talen Roux', title: 'Afterlight', sets: 2 },
]

export const GEM_SCORE = 86
/** Written the way gems.reason() writes it: the two strongest parts of the score. */
export const GEM_REASON = 'Played by 1 DJ you follow, seen in only 1 set in your history.'

/** The Discovery deck after the gem. */
export const DECK: Track[] = [
  { id: 'pale-signal', artist: 'Ines Varo', title: 'Pale Signal', sets: 2, label: 'Hollow Tide', genre: 'Minimal' },
  { id: 'afterlight', artist: 'Talen Roux', title: 'Afterlight', sets: 2, label: 'Fieldwork', genre: 'Tech House' },
]
export const SEEN_BEFORE: Track = { id: 'copper', artist: 'Odile Marsh', title: 'Copper Line', sets: 1 }

export type Crate = { id: string; name: string; count: number }
export const CRATES: Crate[] = [
  { id: 'warm', name: 'Warm Up', count: 14 },
  { id: 'peak', name: 'Peak Time', count: 22 },
  { id: 'after', name: 'Afterhours', count: 9 },
]
export const AFTERHOURS: Track[] = [
  { id: 'slow-bloom', artist: 'Ines Varo', title: 'Slow Bloom', sets: 3 },
  { id: 'hush', artist: 'Mira Kessel', title: 'Hush Protocol', sets: 2 },
  { id: 'saltwater', artist: 'Juno Raas', title: 'Saltwater', sets: 5 },
]

export const EXPORTS = [
  { key: 'TXT', text: 'One “Artist - Title (Version)” per line' },
  { key: 'CSV', text: 'Spreadsheet (Excel, Numbers, Google Sheets)' },
  { key: 'TSV', text: 'Tab-separated, for pasting into spreadsheets' },
  { key: 'JSON', text: 'Structured data, for scripts and other apps' },
  { key: 'HTML', text: 'A page you can open in any browser or print' },
]

export const RADAR_TRACK = {
  artist: 'Kaelo',
  title: 'Tidewater',
  where: 'Track 9 at 52:40 in Mira Kessel @ Harbour Nights',
  release: '5 Dec 2026',
}
export const RADAR_ID = { where: 'Track 4 at 18:05 in Seren Moto · Warehouse Session' }
