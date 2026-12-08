import type { ReactNode } from 'react'
import { m } from 'motion/react'
import { Gem, Heart, Radar, Rss, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SPRING } from '@/lib/motion'
import { CRATES, type Track } from '@/lib/story-data'
import { Artwork } from './Artwork'

/* Small building blocks shared by the story scenes. */

/** The app's sidebar, collapsed (68px in the app). It opens on hover after a short pause, like the real one. */
const NAV = [
  { key: 'search', label: 'Search', icon: Search },
  { key: 'feed', label: 'Feed', icon: Rss },
  { key: 'gems', label: 'Hidden Gems', icon: Gem },
  { key: 'liked', label: 'Liked', icon: Heart },
  { key: 'radar', label: 'Release Radar', icon: Radar },
] as const

export function Sidebar({ active }: { active: string }) {
  const item = (key: string, label: string, glyph: ReactNode) => (
    <li key={key} className="relative flex h-9 items-center">
      {active === key && (
        <m.span layoutId="nav-pill" transition={SPRING.glide} className="absolute inset-0 rounded-lg bg-[#1c2019]" />
      )}
      <span className={cn('relative grid w-[40px] shrink-0 place-items-center @lg:w-[44px]', active === key ? 'text-acid' : 'text-dust')}>
        {glyph}
      </span>
      <span
        className={cn(
          'relative truncate pr-3 text-[0.8125rem] whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover/side:opacity-100 group-hover/side:delay-200',
          active === key ? 'text-bone' : 'text-dust',
        )}
      >
        {label}
      </span>
    </li>
  )
  return (
    <aside
      aria-hidden
      className="group/side absolute inset-y-0 left-0 z-20 w-[48px] overflow-hidden border-r border-groove bg-[#0d0f0c] px-1 py-4 transition-[width] duration-300 ease-out-expo @lg:w-[60px] @lg:px-2 @lg:hover:w-[176px] @lg:hover:delay-200"
    >
      <svg viewBox="0 0 20 20" className="mb-5 ml-[10px] block size-5 text-acid @lg:ml-[12px]" fill="currentColor">
        <rect x="1" y="7" width="3" height="6" rx="1" />
        <rect x="6" y="3" width="3" height="14" rx="1" />
        <rect x="11" y="5" width="3" height="10" rx="1" />
        <rect x="16" y="8" width="3" height="4" rx="1" />
      </svg>
      <ul className="flex flex-col gap-1">{NAV.map((n) => item(n.key, n.label, <n.icon className="size-[17px]" strokeWidth={1.9} />))}</ul>
      <p className="mt-5 mb-2 h-3 pl-3 font-label text-[0.5625rem] tracking-[0.08em] whitespace-nowrap text-dust uppercase opacity-0 transition-opacity duration-200 group-hover/side:opacity-100 group-hover/side:delay-200">
        Crates
      </p>
      <ul className="flex flex-col gap-1">
        {CRATES.map((c) =>
          item(
            c.id,
            c.name,
            // collapsed, a crate shows its initial in a small tile (as in the app)
            <span className="grid size-[18px] place-items-center rounded-[5px] border border-current font-label text-[0.5625rem] font-bold">{c.name[0]}</span>,
          ),
        )}
      </ul>
    </aside>
  )
}

/** The Gem Score, written on a diamond (track_list.py paints it the same way). */
export function ScoreDiamond({ score, strong, className }: { score: number; strong?: boolean; className?: string }) {
  return (
    <span className={cn('relative grid size-8 shrink-0 place-items-center', className)}>
      <span
        className={cn(
          'absolute inset-[4px] rotate-45 rounded-[4px] border transition-colors duration-500',
          strong ? 'border-acid bg-acid' : 'border-[#3a3e33] bg-night',
        )}
      />
      <span className={cn('relative font-label text-[0.6875rem] font-bold tabular-nums', strong ? 'text-night' : 'text-dust')}>{score}</span>
    </span>
  )
}

/** Artist – Title, the way every row on the page writes it. */
export function TrackName({ track, className }: { track: Pick<Track, 'artist' | 'title'>; className?: string }) {
  return (
    <span className={cn('min-w-0 truncate', className)}>
      <span className="font-semibold text-bone">{track.artist}</span>
      <span className="text-dust"> – {track.title}</span>
    </span>
  )
}

/** The artwork that travels from scene to scene (one layoutId per stage). */
export function HeroArt({ track, className }: { track: Track; className?: string }) {
  return (
    <m.span layoutId="hero-art" transition={SPRING.glide} className={cn('block shrink-0', className)}>
      <Artwork track={track} className="size-full" />
    </m.span>
  )
}

/** Scene header: small label, title, optional right side. */
export function SceneHead({ eyebrow, title, right }: { eyebrow: string; title: string; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-groove pb-3">
      <div className="min-w-0">
        <p className="font-label text-[0.625rem] tracking-[0.08em] text-dust uppercase">{eyebrow}</p>
        <p className="mt-1 truncate text-[1.0625rem] font-semibold text-bone @lg:text-[1.25rem]">{title}</p>
      </div>
      {right}
    </div>
  )
}

/** A number that bumps when it changes. */
export function Bump({ value, className }: { value: number; className?: string }) {
  return (
    <m.span
      key={value}
      initial={{ scale: 1.45, y: -2 }}
      animate={{ scale: 1, y: 0 }}
      transition={SPRING.pop}
      className={cn('inline-block tabular-nums', className)}
    >
      {value}
    </m.span>
  )
}
