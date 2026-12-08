import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m, useInView } from 'motion/react'
import { Check, Plus } from 'lucide-react'
import { WordsReveal } from '@/components/ui/words-reveal'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { DUR, EASE, SPRING } from '@/lib/motion'
import { Artwork } from '@/components/story/Artwork'

/**
 * Follow DJs & My Feed. You follow a DJ; the feed fills with the three kinds of item the
 * app shows (new set, ID identified, possible release). Example data.
 */
const ITEMS = [
  { kind: 'New set', title: 'Mira Kessel @ Harbour Nights', sub: '6 Dec 2026 · 14 tracks left to check', when: '2 hours ago', fresh: true },
  { kind: 'ID identified', title: 'ID identified: Kaelo – Undertow', sub: 'Seren Moto · Warehouse Session', when: 'yesterday', fresh: true },
  { kind: 'Possible release', title: 'Possible release: Kaelo – Tidewater', sub: 'Found on Apple Music · confirm it in Release Radar', when: '3 days ago' },
]

export function FollowFeed() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -25% 0px' })
  const reduced = useReducedMotion()
  const [following, setFollowing] = useState(false)
  useEffect(() => {
    if (!inView) return
    if (reduced) return setFollowing(true)
    const t = window.setTimeout(() => setFollowing(true), 900)
    return () => window.clearTimeout(t)
  }, [inView, reduced])

  return (
    <section aria-labelledby="feed-title" className="mx-auto max-w-[90rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <WordsReveal id="feed-title" text="Stay close to your favourite selectors." accentFrom={3} className="max-w-[16ch] text-[clamp(2.25rem,6.4vw,4rem)] uppercase lg:text-[min(4rem,4.2vw)]" />

      <div className="mt-14 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5 xl:col-span-4">
          <p className="plate w-fit max-w-[34ch] text-[1.0625rem] leading-relaxed text-dust">
            Follow a DJ and Underset looks for their new sets when it starts and every few hours while it is open. New sets, IDs that got a name and
            possible releases land in one feed.
          </p>
          {/* the DJ you follow */}
          <div className="mt-8 flex items-center gap-4 rounded-2xl border border-groove bg-[#0f110e] p-4" aria-hidden>
            <Artwork track={{ id: 'mira', artist: 'Mira Kessel', title: '', sets: 0 }} className="size-12" round grooves={false} />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-semibold text-bone">Mira Kessel</span>
              <span className="truncate text-[0.8125rem] text-dust">Netherlands · 812 tracklists</span>
            </span>
            <m.span
              layout
              transition={SPRING.pop}
              className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.8125rem] font-semibold transition-colors duration-300 ${
                following ? 'border border-acid text-acid' : 'bg-acid text-night'
              }`}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span key={String(following)} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={SPRING.pop}>
                  {following ? <Check className="size-3.5" strokeWidth={3} /> : <Plus className="size-3.5" strokeWidth={3} />}
                </m.span>
              </AnimatePresence>
              {following ? 'Following' : 'Follow'}
            </m.span>
          </div>
        </div>

        <div ref={ref} className="lg:col-span-7 xl:col-start-6" aria-hidden>
          <div className="mb-3 flex items-baseline justify-between font-label text-[0.6875rem] tracking-[0.06em] text-dust uppercase">
            <span>My Feed</span>
            <span>Example</span>
          </div>
          <ul className="border-t border-groove">
            {ITEMS.map((it, i) => (
              <m.li
                key={it.title}
                initial={{ opacity: 0, y: -10 }}
                animate={following ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: DUR.base, ease: EASE, delay: 0.35 + i * 0.22 }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-groove py-4 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto]"
              >
                <span className="font-label text-[0.6875rem] tracking-[0.06em] text-acid uppercase">{it.kind}</span>
                <span className="col-start-1 flex min-w-0 flex-col sm:col-start-2 sm:row-start-1">
                  <span className="truncate font-semibold text-bone">{it.title}</span>
                  <span className="truncate text-[0.875rem] text-dust">{it.sub}</span>
                </span>
                <span className="col-start-2 row-span-2 row-start-1 flex flex-col items-end gap-1.5 sm:col-start-3 sm:row-span-1">
                  {it.fresh && <span className="rounded-full bg-acid px-2 py-0.5 font-label text-[0.5625rem] font-bold text-night uppercase">New</span>}
                  <span className="text-[0.8125rem] whitespace-nowrap text-dust">{it.when}</span>
                </span>
              </m.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
