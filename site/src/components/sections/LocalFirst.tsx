import { m } from 'motion/react'
import { WordsReveal } from '@/components/ui/words-reveal'
import { EASE } from '@/lib/motion'

/**
 * Local-first, said plainly and set like a record sleeve's credits: what stays on your
 * computer, and the few things Underset asks the internet for. Facts from the app's
 * Settings → About ("Private by design") and Track details.
 */
const STAYS = ['Your library of found tracks', 'Likes and crates', 'Notes and tags', 'Search history', 'Your feed and Release Radar', 'Your DNA']
const READS: [string, string][] = [
  ['1001Tracklists', 'Public tracklists, one page every 8 seconds, as the site asks.'],
  ['Apple Music', 'Artwork, release dates and possible releases. Only artist and title are sent. You can turn it off in Settings.'],
  ['GitHub', 'Whether a new version of Underset is out.'],
  ['Spotify · SoundCloud', 'Only when you click a link: it opens in your browser.'],
]

export function LocalFirst() {
  return (
    <section aria-labelledby="local-title" className="mx-auto max-w-[90rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <WordsReveal id="local-title" text="Your discoveries stay yours." accentFrom={2} className="max-w-[14ch] text-[clamp(2.1rem,8vw,6rem)] uppercase" />
      <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="plate w-fit max-w-[30ch] text-[1.125rem] leading-relaxed text-bone sm:text-[1.25rem]">
            Your crates, preferences and discovery history are stored on your computer. No account required.
          </p>
          <p className="plate mt-6 w-fit font-label text-xs tracking-[0.06em] text-dust uppercase">Free · No account · No tracking</p>
        </div>

        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
          className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:col-span-8 lg:gap-10"
        >
          <div>
            <h3 className="plate mb-3 w-fit font-label text-xs tracking-[0.06em] text-acid uppercase">Stays on your computer</h3>
            <ul className="border-t border-groove">
              {STAYS.map((s) => (
                <li key={s} className="border-b border-groove py-3 text-[1.0625rem] text-bone">
                  <span className="plate">{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="plate mb-3 w-fit font-label text-xs tracking-[0.06em] text-dust uppercase">What Underset asks the internet for</h3>
            <dl className="border-t border-groove">
              {READS.map(([k, v]) => (
                <div key={k} className="border-b border-groove py-3">
                  <dt className="plate w-fit font-semibold text-bone">{k}</dt>
                  <dd className="plate mt-1 w-fit text-[0.9375rem] leading-relaxed text-dust">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </m.div>
      </div>
    </section>
  )
}
