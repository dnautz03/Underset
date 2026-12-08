import { AnimatePresence, m } from 'motion/react'
import { cn } from '@/lib/utils'
import { DUR, EASE, SPRING, STAGGER } from '@/lib/motion'
import { GEM, GEM_REASON, GEM_SCORE, RESULTS, type Track } from '@/lib/story-data'
import { Artwork } from '../Artwork'
import { HeroArt, ScoreDiamond, SceneHead, TrackName } from '../parts'

/**
 * Hidden Gems. Beats:
 *   0  the clean tracklist from the search, most played first
 *   1  Underset weighs it: the much-played rows step back, the rare one stays lit
 *   2  the list re-sorts by Gem Score; the gem lifts out with its score and reason
 */
const SCORES: Record<string, number> = { 'low-orbit': 31, 'night-shift': 38, glasshouse: 44, 'paper-sun': 57, afterlight: 71, undertow: GEM_SCORE }
const MAX = Math.max(...RESULTS.map((t) => t.sets))

export function GemsScene({ beat }: { beat: number }) {
  const sorted = beat >= 2
  const rows = sorted ? [...RESULTS].sort((a, b) => SCORES[b.id] - SCORES[a.id]) : RESULTS

  return (
    <div className="flex h-full flex-col">
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={beat >= 1 ? 'gems' : 'results'}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: DUR.fast, ease: EASE }}
        >
          {beat >= 1 ? (
            <SceneHead eyebrow="Hidden Gems" title="Your rarest tracks, best first" right={<Hint>Gem score</Hint>} />
          ) : (
            <SceneHead eyebrow="Mira Kessel · last 12 months" title="6 tracks from 14 sets" right={<Hint>In your history</Hint>} />
          )}
        </m.div>
      </AnimatePresence>

      <ol className="mt-2 flex flex-col">
        {rows.map((t, i) => (
          <Row key={t.id} track={t} index={i} beat={beat} />
        ))}
      </ol>
    </div>
  )
}

function Hint({ children }: { children: string }) {
  return <span className="hidden shrink-0 font-label text-[0.625rem] tracking-[0.08em] text-dust uppercase @md:inline">{children}</span>
}

function Row({ track, index, beat }: { track: Track; index: number; beat: number }) {
  const gem = track.id === GEM.id
  // how much a row steps back while Underset weighs the list: the more sets, the quieter
  const weight = beat === 0 ? 1 : gem ? 1 : 0.62 - (track.sets / MAX) * 0.36
  const open = gem && beat >= 2
  return (
    <m.li
      layout="position"
      transition={{
        layout: SPRING.glide,
        // rows step back one after another, top to bottom, like a reader going down the list
        opacity: { duration: DUR.base, ease: EASE, delay: beat === 1 ? index * STAGGER * 1.5 : 0 },
        x: { duration: DUR.base, ease: EASE, delay: index * STAGGER },
      }}
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: weight, x: 0 }}
      className={cn('relative border-b border-groove/70', open && 'border-transparent')}
    >
      {/* the lifted card's backing: it rises out of the list */}
      <m.span
        aria-hidden
        className="absolute -inset-x-3 inset-y-0 rounded-xl border border-groove bg-deck"
        initial={false}
        animate={{ opacity: open ? 1 : 0, scale: open ? 1 : 0.97, y: open ? -2 : 0 }}
        transition={SPRING.soft}
      />
      <div className={cn('relative grid items-center gap-3 py-2.5 @lg:py-3', open ? 'grid-cols-[3.5rem_minmax(0,1fr)_auto] py-3.5 @lg:py-4' : 'grid-cols-[1.75rem_minmax(0,1fr)_auto] @lg:grid-cols-[2rem_minmax(0,1fr)_auto]')}>
        {gem ? (
          <HeroArt track={track} className={open ? 'size-14' : 'size-7 @lg:size-8'} />
        ) : (
          <Artwork track={track} className="size-7 @lg:size-8" grooves={false} />
        )}
        <span className="flex min-w-0 flex-col">
          <TrackName track={track} className={open ? 'text-[1.0625rem] @lg:text-[1.125rem]' : 'text-[0.9rem] @lg:text-[0.98rem]'} />
          <AnimatePresence initial={false}>
            {open && (
              <m.span
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: DUR.base, ease: EASE, delay: 0.25 }}
                className="overflow-hidden"
              >
                <span className="mt-1 block text-[0.8125rem] leading-snug font-medium text-acid">{GEM_REASON}</span>
                <span className="mt-0.5 block text-[0.75rem] text-dust">
                  {track.label} · {track.genre} · played in 1 set
                </span>
              </m.span>
            )}
          </AnimatePresence>
        </span>
        <span className="flex items-center justify-end">
          {beat >= 2 ? (
            <m.span initial={{ opacity: 0, scale: 0.6, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ ...SPRING.pop, delay: gem ? 0.35 : 0.1 + index * 0.04 }}>
              <ScoreDiamond score={SCORES[track.id]} strong={gem} className={gem ? 'size-10' : undefined} />
            </m.span>
          ) : (
            <span
              className={cn(
                'font-label text-[0.6875rem] whitespace-nowrap tabular-nums transition-colors duration-500',
                beat >= 1 && track.sets <= 2 ? 'text-acid' : 'text-dust',
              )}
            >
              {track.sets} {track.sets === 1 ? 'set' : 'sets'}
            </span>
          )}
        </span>
      </div>
    </m.li>
  )
}
