import { useRef } from 'react'
import { m, useInView } from 'motion/react'
import { WordsReveal } from '@/components/ui/words-reveal'
import { EASE, EASE_IN_OUT } from '@/lib/motion'

/**
 * Your DNA, drawn as a groove fingerprint: one ring per month (oldest inside), the grey arc is
 * what you discovered that month, the acid arc what you kept (liked or crated). Same numbers the
 * app's DNA page counts (app/stats/dna.py: monthly discovered/saved, personality). Example data.
 */
const MONTHLY: [string, number, number][] = [
  ['Jan', 40, 4], ['Feb', 62, 9], ['Mar', 55, 6], ['Apr', 90, 14], ['May', 74, 12], ['Jun', 120, 19],
  ['Jul', 104, 22], ['Aug', 138, 18], ['Sep', 96, 21], ['Oct', 150, 30], ['Nov', 132, 27], ['Dec', 160, 34],
]
const MAX = Math.max(...MONTHLY.map((m) => m[1]))

export function DjDna() {
  const ref = useRef<HTMLDivElement>(null)
  const on = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })

  return (
    <section aria-labelledby="dna-title" className="border-y border-groove bg-[#0d0f0c]">
      <div className="mx-auto grid max-w-[90rem] grid-cols-1 items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-12 lg:px-12 lg:py-36">
        <div ref={ref} className="order-2 lg:order-1 lg:col-span-6" role="img" aria-label="A fingerprint of rings, one per month: how many tracks were discovered and how many were kept.">
          <svg viewBox="0 0 400 400" className="mx-auto block w-full max-w-[520px]">
            {MONTHLY.map(([, disc, saved], i) => {
              const r = 44 + i * 12.5
              const rot = -90 + i * 29
              const d = (disc / MAX) * 0.92
              const s = (saved / MAX) * 0.92
              const delay = 0.15 + i * 0.07
              return (
                <g key={i} transform={`rotate(${rot} 200 200)`}>
                  <circle cx="200" cy="200" r={r} fill="none" stroke="#1a1d16" strokeWidth="1" />
                  <m.circle
                    cx="200" cy="200" r={r} fill="none" stroke="#4a503f" strokeWidth="5" strokeLinecap="round" pathLength={1}
                    strokeDasharray={`${d} 1`}
                    initial={{ strokeDashoffset: d }}
                    animate={{ strokeDashoffset: on ? 0 : d }}
                    transition={{ duration: 1.1, ease: EASE_IN_OUT, delay }}
                  />
                  <m.circle
                    cx="200" cy="200" r={r} fill="none" stroke="var(--color-acid)" strokeWidth="5" strokeLinecap="round" pathLength={1}
                    strokeDasharray={`${s} 1`}
                    initial={{ strokeDashoffset: s }}
                    animate={{ strokeDashoffset: on ? 0 : s }}
                    transition={{ duration: 0.9, ease: EASE_IN_OUT, delay: delay + 0.45 }}
                  />
                </g>
              )
            })}
            <circle cx="200" cy="200" r="22" fill="var(--color-acid)" />
            <circle cx="200" cy="200" r="3.5" fill="#0b0c0a" />
          </svg>
          <div className="mt-4 flex justify-center gap-6 font-label text-[0.6875rem] tracking-[0.06em] text-dust uppercase">
            <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-[#4a503f]" />Discovered</span>
            <span className="flex items-center gap-2"><span className="h-1 w-5 rounded-full bg-acid" />Kept</span>
            <span>One ring a month</span>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
          <WordsReveal id="dna-title" text="Discover your own sound." accentFrom={2} className="max-w-[11ch] text-[clamp(2.25rem,6.4vw,4rem)] uppercase lg:text-[min(4rem,4.2vw)]" />
          <p className="plate mt-6 w-fit max-w-[36ch] text-[1.0625rem] leading-relaxed text-dust">
            Your DNA turns what you search, like and crate into a picture of how you dig, month by month: the DJs you keep coming back to, the labels and
            genres you save, how much of what you hear you keep.
          </p>

          <m.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
            className="mt-10 border-t border-groove pt-6"
          >
            <p className="font-label text-[0.6875rem] tracking-[0.06em] text-dust uppercase">Example · your personality</p>
            <p className="type-display mt-3 text-[clamp(1.6rem,3.2vw,2.25rem)] leading-[1] text-acid uppercase">The Hidden Gem Hunter</p>
            <p className="mt-2 max-w-[38ch] text-bone">Most of what you keep shows up in very few sets of your history.</p>
            <p className="mt-4 text-[0.875rem] text-dust">It appears once you have kept 25 tracks. Everything is counted on your computer, from your own library.</p>
          </m.div>
        </div>
      </div>
    </section>
  )
}
