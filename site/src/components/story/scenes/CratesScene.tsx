import { AnimatePresence, m } from 'motion/react'
import { ArrowDownToLine } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DUR, EASE, SPRING, STAGGER } from '@/lib/motion'
import { AFTERHOURS, CRATES, EXPORTS, GEM } from '@/lib/story-data'
import { Artwork } from '../Artwork'
import { Bump, HeroArt, SceneHead, TrackName } from '../parts'

/**
 * Crates. Beats:
 *   0  your crates; the track you crated in Discovery is on its way to Afterhours
 *   1  it lands: the crate counts it and opens, the new track on top
 *   2  Export: the formats the app writes, each with what it is for
 */
export function CratesScene({ beat }: { beat: number }) {
  const landed = beat >= 1
  return (
    <div className="relative flex h-full flex-col">
      <SceneHead
        eyebrow="Your collection"
        title={landed ? 'Afterhours' : 'Crates'}
        right={
          <m.span
            initial={false}
            animate={{ opacity: landed ? 1 : 0, y: landed ? 0 : 4 }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.75rem] font-semibold transition-colors duration-300',
              beat >= 2 ? 'border-acid bg-acid text-night' : 'border-groove text-bone',
            )}
          >
            <ArrowDownToLine className="size-3.5" strokeWidth={2.25} />
            Export
          </m.span>
        }
      />

      {/* the crated track, in flight */}
      <m.div className="relative" initial={false} animate={{ height: landed ? 16 : 56 }} transition={SPRING.glide}>
        <AnimatePresence>
          {!landed && (
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="absolute inset-x-0 top-3 flex items-center gap-3"
            >
              <HeroArt track={GEM} className="size-9" />
              <TrackName track={GEM} className="text-[0.875rem]" />
              <span className="ml-auto font-label text-[0.625rem] tracking-[0.08em] whitespace-nowrap text-acid uppercase">→ Afterhours</span>
            </m.div>
          )}
        </AnimatePresence>
      </m.div>

      <ul className="flex flex-col gap-1.5">
        {CRATES.map((c) => {
          const target = c.id === 'after'
          const open = target && landed
          return (
            <m.li
              key={c.id}
              layout="position"
              transition={SPRING.glide}
              className={cn(
                'rounded-xl border transition-colors duration-500',
                target && !landed ? 'border-acid/60 bg-deck' : open ? 'border-groove bg-deck' : 'border-groove/70',
              )}
            >
              <m.div
                className="flex items-center gap-3 px-3 py-2.5"
                initial={false}
                animate={target && landed ? { scale: [1, 1.025, 1] } : { scale: 1 }}
                transition={{ duration: 0.45, delay: 0.2 }}
              >
                <span
                  className={cn(
                    'grid size-7 place-items-center rounded-[7px] border font-label text-[0.6875rem] font-bold',
                    target ? 'border-acid text-acid' : 'border-[#3a3e33] text-dust',
                  )}
                >
                  {c.name[0]}
                </span>
                <span className={cn('text-[0.9rem] font-semibold', target ? 'text-bone' : 'text-dust')}>{c.name}</span>
                <span className="ml-auto font-label text-[0.6875rem] text-dust">
                  {target ? <Bump value={landed ? c.count + 1 : c.count} className={landed ? 'text-acid' : ''} /> : c.count} tracks
                </span>
              </m.div>
              <AnimatePresence initial={false}>
                {open && (
                  <m.ol
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: DUR.base, ease: EASE, delay: 0.15 }}
                    className="overflow-hidden px-3"
                  >
                    {[GEM, ...AFTERHOURS].map((t, k) => (
                      <m.li
                        key={t.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: DUR.base, ease: EASE, delay: 0.25 + k * STAGGER }}
                        className="flex items-center gap-3 border-t border-groove/70 py-2"
                      >
                        {t.id === GEM.id ? <HeroArt track={t} className="size-7" /> : <Artwork track={t} className="size-7" grooves={false} />}
                        <TrackName track={t} className="text-[0.84rem]" />
                        {t.id === GEM.id && (
                          <span className="ml-auto font-label text-[0.5625rem] tracking-[0.08em] whitespace-nowrap text-acid uppercase">Just added</span>
                        )}
                      </m.li>
                    ))}
                  </m.ol>
                )}
              </AnimatePresence>
            </m.li>
          )
        })}
      </ul>

      {/* export menu: a list with what each format is for, not a wall of badges */}
      <AnimatePresence>
        {beat >= 2 && (
          <m.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={SPRING.soft}
            className="absolute top-[3.6rem] right-0 z-10 w-[min(100%,19rem)] origin-top-right rounded-xl border border-groove bg-[#141612] p-1.5 shadow-[0_24px_50px_-14px_rgb(0_0_0/0.8)]"
          >
            <p className="px-2.5 pt-1.5 pb-2 font-label text-[0.5625rem] tracking-[0.08em] text-dust uppercase">Export Afterhours · 10 tracks</p>
            <ul>
              {EXPORTS.map((f, k) => (
                <m.li
                  key={f.key}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: DUR.fast, ease: EASE, delay: 0.1 + k * 0.045 }}
                  className={cn('grid grid-cols-[3rem_minmax(0,1fr)] items-baseline rounded-lg px-2.5 py-1.5', k === 0 && 'bg-[#1c2019]')}
                >
                  <span className={cn('font-mono text-[0.6875rem] font-bold', k === 0 ? 'text-acid' : 'text-bone')}>{f.key}</span>
                  <span className="truncate text-[0.75rem] text-dust">{f.text}</span>
                </m.li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
