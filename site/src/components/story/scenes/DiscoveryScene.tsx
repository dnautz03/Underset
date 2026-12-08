import type { ReactNode } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { ArrowLeft, ArrowRight, Box, Check, Eye, Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DUR, EASE, SPRING } from '@/lib/motion'
import { CRATES, DECK, GEM, GEM_REASON, SEEN_BEFORE, type Track } from '@/lib/story-data'
import { Artwork } from '../Artwork'
import { Bump, HeroArt } from '../parts'

/**
 * Discovery Mode (it *is* Hidden Gems in the app: a session of your rarest tracks). No audio plays
 * in the page; the Listen chips open the track elsewhere. Beats:
 *   0  the gem is the card in the middle, with its reason and where to listen
 *   1  Like: the heart pops, the counter bumps
 *   2  Crate: the crate menu opens, Afterhours gets a tick
 *   3  Next: the cards glide one step, the gem joins the ones you've seen
 */
export function DiscoveryScene({ beat }: { beat: number }) {
  const moved = beat >= 3
  const cards: { track: Track; slot: -1 | 0 | 1 | 2 }[] = moved
    ? [
        { track: GEM, slot: -1 },
        { track: DECK[0], slot: 0 },
        { track: DECK[1], slot: 1 },
      ]
    : [
        { track: SEEN_BEFORE, slot: -1 },
        { track: GEM, slot: 0 },
        { track: DECK[0], slot: 1 },
      ]
  const current = moved ? DECK[0] : GEM
  const liked = beat >= 1 && !moved
  const crated = beat >= 2

  return (
    <div className="flex h-full flex-col">
      {/* session bar: progress and this session's counters */}
      <div className="flex items-center gap-4">
        <span className="font-label text-[0.625rem] tracking-[0.08em] whitespace-nowrap text-dust uppercase">
          Hidden Gems · <span className="tabular-nums">{moved ? 2 : 1}</span> of 24
        </span>
        <span className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-groove">
          <m.span className="absolute inset-y-0 left-0 rounded-full bg-acid" initial={false} animate={{ width: moved ? '8.3%' : '4.2%' }} transition={SPRING.glide} />
        </span>
        <span className="flex items-center gap-3 font-label text-[0.75rem] text-bone">
          <span className="flex items-center gap-1">
            <Heart className="size-3.5 text-acid" fill="currentColor" strokeWidth={0} />
            <Bump value={beat >= 1 ? 1 : 0} />
          </span>
          <span className="flex items-center gap-1">
            <Box className="size-3.5 text-dust" strokeWidth={2} />
            <Bump value={crated ? 1 : 0} />
          </span>
        </span>
      </div>

      {/* artwork carousel: seen cards to the left, next ones to the right, turned in perspective */}
      <div className="relative mt-5 flex h-[38%] min-h-[120px] items-center justify-center [perspective:900px]">
        {cards.map(({ track, slot }) => (
          <Card key={track.id} track={track} slot={slot} />
        ))}
      </div>

      {/* the current track's words */}
      <div className="mt-4 text-center">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DUR.fast, ease: EASE }}
          >
            <p className="truncate font-display text-[1.25rem] leading-none font-extrabold tracking-[-0.02em] uppercase [font-stretch:115%] @lg:text-[1.6rem]">
              {current.title}
            </p>
            <p className="mt-1.5 text-[0.875rem] text-dust">{current.artist}</p>
            <p className="mx-auto mt-2 max-w-[44ch] text-[0.78rem] leading-snug font-medium text-acid">
              {current.id === GEM.id ? GEM_REASON : 'Seen in only 2 sets in your history, new in your history.'}
            </p>
            <p className="mt-1 text-[0.72rem] text-dust">
              {current.label} · {current.genre} · played in {current.sets} {current.sets === 1 ? 'set' : 'sets'}
            </p>
          </m.div>
        </AnimatePresence>
        <div className="mt-3 flex justify-center gap-1.5">
          {['Spotify', 'SoundCloud', 'Apple Music'].map((p) => (
            <span key={p} className="rounded-full border border-groove px-2.5 py-1 text-[0.6875rem] text-dust">
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* controls */}
      <div className="relative mt-auto flex items-center justify-center gap-2.5 pt-4 @lg:gap-4">
        <Pill icon={<ArrowLeft className="size-3.5" />} label="Previous" />
        <Round label="Crate" on={crated} size="sm">
          <Box className="size-4" strokeWidth={2} />
        </Round>
        <Round label={liked ? 'Liked' : 'Like'} on={liked} size="lg" pop>
          <Heart className="size-5" strokeWidth={2} fill={liked ? 'currentColor' : 'none'} />
        </Round>
        <Round label="Listened" size="sm">
          <Eye className="size-4" strokeWidth={2} />
        </Round>
        <Pill icon={<ArrowRight className="size-3.5" />} label="Next" primary pressed={moved} />

        {/* the crate menu, opened from the Crate button */}
        <AnimatePresence>
          {beat === 2 && (
            <m.ul
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.97 }}
              transition={SPRING.soft}
              className="absolute bottom-[calc(100%-0.25rem)] left-1/2 z-10 w-44 origin-bottom -translate-x-[78%] rounded-xl border border-groove bg-[#141612] p-1.5 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)]"
            >
              {CRATES.map((c) => {
                const pick = c.id === 'after'
                return (
                  <li key={c.id} className={cn('flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[0.8125rem]', pick ? 'bg-[#1c2019] text-bone' : 'text-dust')}>
                    {c.name}
                    {pick && (
                      <m.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...SPRING.pop, delay: 0.25 }}>
                        <Check className="size-3.5 text-acid" strokeWidth={3} />
                      </m.span>
                    )}
                  </li>
                )
              })}
            </m.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* slot −1: seen (left) · 0: current · 1: next (right) */
const SLOT = {
  '-1': { x: '-118%', scale: 0.62, rotateY: 28, opacity: 0.35, z: 0 },
  '0': { x: '0%', scale: 1, rotateY: 0, opacity: 1, z: 2 },
  '1': { x: '118%', scale: 0.62, rotateY: -28, opacity: 0.45, z: 1 },
  '2': { x: '200%', scale: 0.5, rotateY: -32, opacity: 0, z: 0 },
}

function Card({ track, slot }: { track: Track; slot: -1 | 0 | 1 | 2 }) {
  const s = SLOT[String(slot) as keyof typeof SLOT]
  const art = 'aspect-square h-full'
  return (
    <m.div
      className="absolute h-full"
      initial={{ ...SLOT['2'] }}
      animate={{ x: s.x, scale: s.scale, rotateY: s.rotateY, opacity: s.opacity }}
      transition={SPRING.glide}
      style={{ zIndex: s.z }}
    >
      {track.id === GEM.id ? (
        <HeroArt track={track} className={cn(art, 'rounded-[10%] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)]')} />
      ) : (
        <Artwork track={track} className={cn(art, 'shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)]')} />
      )}
    </m.div>
  )
}

function Round({ children, label, on, size, pop }: { children: ReactNode; label: string; on?: boolean; size: 'sm' | 'lg'; pop?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-1">
      <m.span
        initial={false}
        animate={pop && on ? { scale: [1, 0.86, 1.18, 1] } : { scale: 1 }}
        transition={{ duration: 0.5, times: [0, 0.25, 0.6, 1], ease: 'easeOut' }}
        className={cn(
          'grid place-items-center rounded-full border transition-colors duration-300',
          size === 'lg' ? 'size-12 @lg:size-14' : 'size-10 @lg:size-11',
          on ? 'border-acid bg-acid text-night' : 'border-groove bg-night text-bone',
        )}
      >
        {children}
      </m.span>
      <span className="hidden font-label text-[0.5625rem] tracking-[0.06em] text-dust uppercase @md:block">{label}</span>
    </span>
  )
}

function Pill({ icon, label, primary, pressed }: { icon: ReactNode; label: string; primary?: boolean; pressed?: boolean }) {
  return (
    <m.span
      initial={false}
      animate={pressed ? { scale: [1, 0.94, 1] } : { scale: 1 }}
      transition={{ duration: 0.35 }}
      className={cn(
        'mb-4 hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.75rem] font-semibold @md:inline-flex',
        primary ? 'flex-row-reverse bg-bone text-night' : 'border border-groove text-dust',
      )}
    >
      {icon}
      {label}
    </m.span>
  )
}
