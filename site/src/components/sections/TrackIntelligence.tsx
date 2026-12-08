import { useRef, type ReactNode } from 'react'
import { m, useInView } from 'motion/react'
import { WordsReveal } from '@/components/ui/words-reveal'
import { DUR, EASE, SPRING } from '@/lib/motion'
import { Artwork } from '@/components/story/Artwork'
import { TrackName } from '@/components/story/parts'

/**
 * Track Intelligence: a row in the list opens into the track's profile, with the same
 * sections as the app's track panel (In your history, Details, Sets). Example data.
 */
const TRACK = { id: 'paper-sun', artist: 'Juno Raas', title: 'Paper Sun', sets: 4 }
const HISTORY = [
  ['Played in', '4 sets'],
  ['DJs', '3'],
  ['First seen', '14 Aug 2026'],
  ['Last seen', '29 Nov 2026'],
]
const DETAILS: [string, string, string?][] = [
  ['Label', 'Hollow Tide', 'Tracklist'],
  ['Genre', 'Deep House', 'Apple Music'],
  ['Release date', '3 Jul 2026', 'Apple Music'],
  ['Length', '6:42', 'Apple Music'],
]
const SETS = [
  ['29 Nov', 'Mira Kessel @ Harbour Nights'],
  ['02 Oct', 'Talen Roux · Fieldwork Radio 118'],
  ['14 Aug', 'Seren Moto · Warehouse Session'],
]
// plays per month, last 12 months (the panel's small bars)
const SPARK = [0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 2]
const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']

export function TrackIntelligence() {
  const ref = useRef<HTMLDivElement>(null)
  const open = useInView(ref, { once: true, margin: '0px 0px -25% 0px' })

  return (
    <section aria-labelledby="ti-title" className="mx-auto grid max-w-[90rem] grid-cols-1 gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:pt-20 lg:pb-40">
      <div className="lg:col-span-5 lg:pt-6 xl:col-span-4">
        <WordsReveal id="ti-title" text="Every track has a story." accentFrom={3} className="max-w-[10ch] text-[clamp(2.25rem,6.4vw,4rem)] uppercase lg:text-[min(4rem,4.2vw)]" />
        <p className="plate mt-6 w-fit max-w-[34ch] text-[1.0625rem] leading-relaxed text-dust">
          Open any track to see where it has been: the sets, the DJs who played it, when it first turned up in your history. Label, genre and release
          date come along when Apple Music knows them.
        </p>
      </div>

      <div ref={ref} className="lg:col-span-7 xl:col-start-6" role="img" aria-label="A track opened into its profile: the sets it was played in, the DJs, when it was first and last seen, and its label, genre and release date.">
        <div className="rounded-[22px] border border-groove bg-[#0f110e] p-4 sm:p-6">
          {/* neighbours in the list, so the opened row reads as one of many */}
          <Row muted track={{ id: 'glasshouse', artist: 'Seren Moto', title: 'Glasshouse' }} />
          <m.div
            initial={false}
            animate={{ backgroundColor: open ? '#151713' : 'rgba(21,23,19,0)' }}
            transition={{ duration: DUR.base }}
            className="-mx-2 rounded-xl px-2 sm:-mx-3 sm:px-3"
          >
            <div className="flex items-center gap-3 py-3">
              <m.span initial={false} animate={{ width: open ? 64 : 32, height: open ? 64 : 32 }} transition={SPRING.glide} className="block shrink-0">
                <Artwork track={TRACK} className="size-full" />
              </m.span>
              <span className="flex min-w-0 flex-col">
                <TrackName track={TRACK} className="text-[1rem] sm:text-[1.125rem]" />
                <m.span initial={false} animate={{ opacity: open ? 1 : 0 }} transition={{ delay: 0.3 }} className="text-[0.8125rem] text-dust">
                  Original Mix
                </m.span>
              </span>
            </div>

            <m.div
              initial={false}
              animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-x-8 gap-y-6 pt-2 pb-5 sm:grid-cols-2">
                <Block title="In your history" delay={0.35} open={open}>
                  {HISTORY.map(([k, v]) => (
                    <KV key={k} k={k} v={v} />
                  ))}
                  <div className="mt-3 flex h-12 items-end gap-[5px]" aria-hidden>
                    {SPARK.map((v, i) => (
                      <m.span
                        key={i}
                        className={`flex-1 rounded-[3px] ${i === SPARK.length - 1 ? 'bg-acid' : v ? 'bg-[#4a503f]' : 'bg-groove'}`}
                        initial={{ height: 4 }}
                        animate={{ height: open ? 4 + v * 16 : 4 }}
                        transition={{ ...SPRING.soft, delay: 0.7 + i * 0.03 }}
                      />
                    ))}
                  </div>
                  <div className="mt-1 flex justify-between font-label text-[0.625rem] text-dust">
                    <span>{MONTHS[0]}</span>
                    <span>{MONTHS[11]}</span>
                  </div>
                </Block>
                <Block title="Details" delay={0.5} open={open}>
                  {DETAILS.map(([k, v, src]) => (
                    <KV key={k} k={k} v={v} src={src} />
                  ))}
                </Block>
                <Block title="Sets" delay={0.65} open={open} className="sm:col-span-2">
                  <ul>
                    {SETS.map(([d, t]) => (
                      <li key={t} className="flex gap-4 border-b border-groove/70 py-2 text-[0.875rem] last:border-0">
                        <span className="w-12 shrink-0 font-label text-[0.75rem] text-dust tabular-nums">{d}</span>
                        <span className="truncate text-bone">{t}</span>
                      </li>
                    ))}
                  </ul>
                </Block>
              </div>
            </m.div>
          </m.div>
          <Row muted track={{ id: 'afterlight', artist: 'Talen Roux', title: 'Afterlight' }} />
        </div>
      </div>
    </section>
  )
}

function Row({ track, muted }: { track: { id: string; artist: string; title: string }; muted?: boolean }) {
  return (
    <div className={`flex items-center gap-3 border-b border-groove/70 py-3 last:border-0 ${muted ? 'opacity-50' : ''}`}>
      <Artwork track={{ ...track, sets: 0 }} className="size-8" grooves={false} />
      <TrackName track={track} className="text-[0.9375rem]" />
    </div>
  )
}

function Block({ title, children, delay, open, className }: { title: string; children: ReactNode; delay: number; open: boolean; className?: string }) {
  return (
    <m.div initial={false} animate={{ opacity: open ? 1 : 0, y: open ? 0 : 8 }} transition={{ duration: DUR.base, ease: EASE, delay }} className={className}>
      <p className="mb-2 font-label text-[0.625rem] tracking-[0.08em] text-dust uppercase">{title}</p>
      {children}
    </m.div>
  )
}

function KV({ k, v, src }: { k: string; v: string; src?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1 text-[0.875rem]">
      <span className="text-dust">{k}</span>
      <span className="flex items-baseline gap-2 text-right whitespace-nowrap text-bone">
        {v}
        {src && <span className="hidden font-label text-[0.5625rem] tracking-[0.06em] text-[#5c6253] uppercase xl:inline">{src}</span>}
      </span>
    </div>
  )
}

