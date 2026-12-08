import type { ReactNode } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { Check, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DUR, EASE, SPRING } from '@/lib/motion'
import { RADAR_ID, RADAR_TRACK } from '@/lib/story-data'
import { SceneHead } from '../parts'

/**
 * Release Radar. States and wording follow the app (Unidentified → Awaiting release → Released,
 * "Possible release on Apple Music", "It's this one"). Beats:
 *   0  two tracks on the radar, one still an ID, one identified but not out
 *   1  Check now: a signal turns up in the grooves
 *   2  a possible release is found on Apple Music
 *   3  you confirm it: Awaiting release becomes Released
 */
export function RadarScene({ beat, running }: { beat: number; running: boolean }) {
  const released = beat >= 3
  return (
    <div className="relative flex h-full flex-col">
      <SceneHead
        eyebrow="Your collection"
        title="Release Radar"
        right={
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.75rem] font-semibold transition-colors duration-300',
              beat === 1 ? 'border-acid text-acid' : 'border-groove text-bone',
            )}
          >
            <RefreshCw className={cn('size-3.5', beat === 1 && running && 'animate-spin [animation-duration:1.4s]')} strokeWidth={2.25} />
            {beat === 1 ? 'Checking…' : 'Check now'}
          </span>
        }
      />

      <div className="mt-4 flex min-h-0 flex-1 flex-col gap-5 @2xl:flex-row @2xl:items-center @2xl:gap-7">
        <Grooves beat={beat} running={running} />

        <ul className="flex min-w-0 flex-1 flex-col gap-2">
          <WatchLine state="unidentified" title="ID – ID" meta={`${RADAR_ID.where} · checked 2 days ago`} dim={beat >= 2} />
          <WatchLine
            state={released ? 'released' : 'awaiting'}
            title={`${RADAR_TRACK.artist} – ${RADAR_TRACK.title}`}
            meta={`${RADAR_TRACK.where} · ${beat >= 1 ? 'checked just now' : 'checked 6 hours ago'}`}
          >
            <AnimatePresence initial={false}>
              {beat === 2 && (
                <m.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: DUR.base, ease: EASE }}
                  className="overflow-hidden"
                >
                  <div className="mt-2.5 rounded-lg bg-acid/10 p-2.5">
                    <p className="text-[0.75rem] leading-snug text-acid">
                      Possible release on Apple Music: {RADAR_TRACK.artist} – {RADAR_TRACK.title} ({RADAR_TRACK.release})
                    </p>
                    <div className="mt-2 flex justify-end gap-1.5">
                      <span className="rounded-full border border-groove px-2.5 py-1 text-[0.6875rem] text-dust">Not it</span>
                      <m.span
                        initial={{ scale: 1 }}
                        animate={{ scale: [1, 1, 0.93, 1] }}
                        transition={{ duration: 0.5, times: [0, 0.6, 0.8, 1], delay: 0.9 }}
                        className="rounded-full bg-acid px-2.5 py-1 text-[0.6875rem] font-semibold text-night"
                      >
                        It&apos;s this one
                      </m.span>
                    </div>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </WatchLine>
        </ul>
      </div>

      {/* the app's toast */}
      <AnimatePresence>
        {released && (
          <m.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ ...SPRING.soft, delay: 0.35 }}
            className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-groove bg-[#141612] px-4 py-2 text-[0.75rem] whitespace-nowrap text-bone"
          >
            <Check className="size-3.5 text-acid" strokeWidth={3} />
            Marked as released
          </m.p>
        )}
      </AnimatePresence>
    </div>
  )
}

type State = 'unidentified' | 'awaiting' | 'released'
const BADGE: Record<State, { text: string; cls: string }> = {
  unidentified: { text: 'Unidentified', cls: 'border-dashed border-[#4a4f43] text-dust' },
  awaiting: { text: 'Awaiting release', cls: 'border-acid/70 text-acid' },
  released: { text: 'Released', cls: 'border-acid bg-acid text-night' },
}

function WatchLine({ state, title, meta, dim, children }: { state: State; title: string; meta: string; dim?: boolean; children?: ReactNode }) {
  const b = BADGE[state]
  return (
    <m.li layout transition={SPRING.glide} className={cn('rounded-xl border border-groove/70 px-3 py-2.5 transition-opacity duration-500', dim && 'opacity-45')}>
      <div className="flex items-center gap-2.5">
        <m.span layout transition={SPRING.pop} className={cn('inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-label text-[0.625rem] font-bold whitespace-nowrap', b.cls)}>
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={b.text}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: DUR.fast, ease: EASE }}
              className="inline-flex items-center gap-1"
            >
              {state === 'released' && <Check className="size-3" strokeWidth={3.5} />}
              {b.text}
            </m.span>
          </AnimatePresence>
        </m.span>
        <span className="truncate text-[0.875rem] font-semibold text-bone">{title}</span>
      </div>
      <p className="mt-1 truncate text-[0.6875rem] text-dust">{meta}</p>
      {children}
    </m.li>
  )
}

/**
 * The radar, drawn as record grooves: a hairline turns slowly over them while the
 * page is on this scene; a found release lights one groove. Not a HUD.
 */
function Grooves({ beat, running }: { beat: number; running: boolean }) {
  const rings = [18, 30, 42, 54, 66, 78, 90]
  const lit = beat >= 1
  const found = beat >= 2
  return (
    <div className="relative mx-auto aspect-square w-[42%] max-w-[230px] shrink-0 @lg:w-[34%] @2xl:mx-0 @2xl:w-[40%]">
      <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
        {rings.map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#24271f" strokeWidth="1" />
        ))}
        {/* the groove where the signal turned up */}
        <circle
          cx="100"
          cy="100"
          r="66"
          fill="none"
          stroke="var(--color-acid)"
          strokeWidth="1.4"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={found ? 0 : 1}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.65,0,0.35,1)', opacity: found ? 0.55 : 0 }}
        />
        {/* the turning hairline */}
        <g className="radar-sweep" data-running={running} style={{ transformOrigin: '100px 100px' }}>
          <line x1="100" y1="100" x2="100" y2="8" stroke="var(--color-acid)" strokeOpacity="0.7" strokeWidth="1" />
          <path d="M100 100 L100 8 A92 92 0 0 0 64 15 Z" fill="var(--color-acid)" opacity="0.05" />
        </g>
        <circle cx="100" cy="100" r="5" fill="var(--color-acid)" />
        {/* the signal */}
        <g style={{ opacity: lit ? 1 : 0, transition: 'opacity 0.4s ease' }}>
          <circle cx="146.7" cy="53.3" r="4" fill="var(--color-acid)" />
          {lit && !found && <circle cx="146.7" cy="53.3" r="4" className="radar-ping" />}
        </g>
      </svg>
    </div>
  )
}
