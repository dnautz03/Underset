import discoveryAvif from '@/assets/showcase/discovery.avif'
import discoveryWebp from '@/assets/showcase/discovery.webp'
import gemsAvif from '@/assets/showcase/gems.avif'
import gemsWebp from '@/assets/showcase/gems.webp'
import radarAvif from '@/assets/showcase/radar.avif'
import radarWebp from '@/assets/showcase/radar.webp'
import cratesAvif from '@/assets/showcase/crates.avif'
import cratesWebp from '@/assets/showcase/crates.webp'
import coversAvif from '@/assets/showcase/covers.avif'
import coversWebp from '@/assets/showcase/covers.webp'
import dnaPersonaAvif from '@/assets/showcase/dna-persona.avif'
import dnaPersonaWebp from '@/assets/showcase/dna-persona.webp'
import dnaBarsAvif from '@/assets/showcase/dna-bars.avif'
import dnaBarsWebp from '@/assets/showcase/dna-bars.webp'

import discoveryAvif1 from '@/assets/showcase/discovery-1x.avif'
import discoveryWebp1 from '@/assets/showcase/discovery-1x.webp'
import gemsAvif1 from '@/assets/showcase/gems-1x.avif'
import gemsWebp1 from '@/assets/showcase/gems-1x.webp'
import radarAvif1 from '@/assets/showcase/radar-1x.avif'
import radarWebp1 from '@/assets/showcase/radar-1x.webp'
import coversAvif1 from '@/assets/showcase/covers-1x.avif'
import coversWebp1 from '@/assets/showcase/covers-1x.webp'
import dnaPersonaAvif1 from '@/assets/showcase/dna-persona-1x.avif'
import dnaPersonaWebp1 from '@/assets/showcase/dna-persona-1x.webp'
import dnaBarsAvif1 from '@/assets/showcase/dna-bars-1x.avif'
import dnaBarsWebp1 from '@/assets/showcase/dna-bars-1x.webp'

/**
 * Real captures of Underset 0.6.2, rendered by the app's own screenshot script
 * (scripts/library_screenshots.py, 2× scale) and cropped to a fragment. Every artist,
 * track, DJ, label and set name in them is invented for the site; covers are painted.
 * Sizes are the 2× pixel sizes, halved for CSS. Most also have a half-size (1×) copy, so phones
 * and 1× screens download a quarter of the pixels; 2× screens still get the full capture.
 */
export const SHOTS = {
  discovery: { avif: discoveryAvif, webp: discoveryWebp, avif1: discoveryAvif1, webp1: discoveryWebp1, w: 2744, h: 1800, alt: 'Discovery Mode in Underset: one track at a time, liked and crated with one press each.' },
  gems: { avif: gemsAvif, webp: gemsWebp, avif1: gemsAvif1, webp1: gemsWebp1, w: 1440, h: 980, alt: 'A track in Hidden Gems, its score on a diamond at the corner of the artwork.' },
  radar: { avif: radarAvif, webp: radarWebp, avif1: radarAvif1, webp1: radarWebp1, w: 1704, h: 520, alt: 'Release Radar in Underset: tracks awaiting release and IDs still unidentified.' },
  covers: { avif: coversAvif, webp: coversWebp, avif1: coversAvif1, webp1: coversWebp1, w: 1650, h: 710, alt: '' },
  crates: { avif: cratesAvif, webp: cratesWebp, w: 264, h: 494, alt: 'Crates in Underset: Warm-up, Peak time, Sunrise, Rollers, Vocals, Afterhours, Closing.' },
  dnaPersona: { avif: dnaPersonaAvif, webp: dnaPersonaWebp, avif1: dnaPersonaAvif1, webp1: dnaPersonaWebp1, w: 1344, h: 187, alt: 'DJ DNA in Underset: The Hidden Gem Hunter.' },
  dnaBars: { avif: dnaBarsAvif, webp: dnaBarsWebp, avif1: dnaBarsAvif1, webp1: dnaBarsWebp1, w: 1800, h: 286, alt: '' },
} as const

export type ShotName = keyof typeof SHOTS

export function Shot({ name, className = '', eager = false }: { name: ShotName; className?: string; eager?: boolean }) {
  const s: { avif: string; webp: string; avif1?: string; webp1?: string; w: number; h: number; alt: string } = SHOTS[name]
  const css = s.w / 2
  // shown at most at its CSS width, and never wider than the screen
  const sizes = `(max-width: ${css + 48}px) calc(100vw - 2.5rem), ${css}px`
  const set = (full: string, half?: string) => (half ? `${half} ${css}w, ${full} ${s.w}w` : full)
  return (
    <picture className={`block ${className}`}>
      <source srcSet={set(s.avif, s.avif1)} sizes={s.avif1 ? sizes : undefined} type="image/avif" />
      <img
        src={s.webp}
        srcSet={s.webp1 ? set(s.webp, s.webp1) : undefined}
        sizes={s.webp1 ? sizes : undefined}
        alt={s.alt}
        width={s.w / 2}
        height={s.h / 2}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="block h-auto w-full"
      />
    </picture>
  )
}
