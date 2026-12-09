import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Wordmark } from '@/components/Nav'
import { Footer } from '@/components/sections/Footer'
import { HOME_URL } from '@/lib/links'

/**
 * /privacy/ — the Privacy Policy for the Underset desktop app and underset.dev.
 * Controller details given by the developer on 2026-12-09. Keep it in step with the app's
 * TERMS (section 5), its telemetry schema and this site's analytics (src/lib/analytics.ts).
 */

export const UPDATED = '9 December 2026'
export const CONTACT = 'danthatsmyn4me@gmail.com'

export default function PrivacyPage() {
  return (
    <>
      <header className="border-b border-groove bg-night">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Wordmark href={HOME_URL} />
          <a href={HOME_URL} className="inline-flex min-h-11 items-center gap-2 text-sm text-dust transition-colors hover:text-bone">
            <ArrowLeft className="size-4" aria-hidden />
            Back to site
          </a>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-[90rem] px-5 pt-12 pb-24 sm:px-8 sm:pt-20 lg:px-12">
        <div className="max-w-[46rem]">
          <h1 className="type-display text-[clamp(2.4rem,9vw,4.25rem)] uppercase">Privacy Policy</h1>
          <p className="mt-4 font-label text-sm text-dust">Last updated: {UPDATED}</p>

          <Section title="The short version">
            <ul className="list-disc space-y-2 pl-5">
              <li>Your searches, the DJs you follow and your library stay on your computer.</li>
              <li>
                The app can share usage statistics and error reports, and this site can count visits and record anonymous
                replays. All of it is <strong className="text-bone">off until you say yes</strong>, and you can change your
                mind at any time.
              </li>
              <li>No account, no ads, and nothing is ever sold.</li>
            </ul>
          </Section>

          <Section title="Who is responsible">
            <p>
              Underset is made by an independent developer, <strong className="text-bone">Dan Hristache</strong> (a private
              person, not a company), based in Bucharest, Romania, who is the controller of the personal data
              described here. For any question or request about your data, write to{' '}
              <a href={`mailto:${CONTACT}`} className="text-bone underline decoration-groove underline-offset-4 hover:decoration-acid">
                {CONTACT}
              </a>
              .
            </p>
          </Section>

          <Section title="The desktop app">
            <h3 className="font-semibold text-bone">What stays on your computer</h3>
            <p>
              Your searches, history, likes, crates, the DJs you follow, downloaded pages, settings and a log file are
              kept in Underset’s folder on your computer (on Windows in %LOCALAPPDATA%\Underset, on a Mac in
              ~/Library/Application Support/Underset). They are not sent to the developer.
            </p>
            <h3 className="mt-6 font-semibold text-bone">What the app contacts to work</h3>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-bone">1001Tracklists</strong>, to read the public tracklist pages you ask for. Like any
                website, it sees your IP address.
              </li>
              <li>
                <strong className="text-bone">Apple’s iTunes Search</strong>, for artwork and release details of tracks you
                look at. Only the artist and title are sent. You can turn this off in Settings (“Look up artwork and release
                info”).
              </li>
              <li>
                <strong className="text-bone">GitHub</strong>, to check for and download updates.
              </li>
            </ul>
            <h3 className="mt-6 font-semibold text-bone">Optional: usage analytics and error reports</h3>
            <p>
              The first time you open the app it asks whether you want to share two things. Both are off until you choose,
              and you can change them at any time in Settings → Privacy &amp; Analytics.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong className="text-bone">Usage analytics</strong>: which screens and features are used and for how long,
                counts (for example how many tracks a search found), the app version and your operating system (Windows,
                macOS or Linux, without the version), and whether an operation such as a search failed or was cancelled.
              </li>
              <li>
                <strong className="text-bone">Error reports</strong>: the kind of error and the place in Underset’s code
                where it happened. The error message is removed.
              </li>
            </ul>
            <p className="mt-3">
              These are linked to a random ID created on your computer, not to your name. They never include the DJs or
              artists you search for, track or set titles, crate names, what you type, file paths or the contents of your
              library. The app never records your screen. Turning both off stops sending at once and deletes the random ID
              from your computer.
            </p>
          </Section>

          <Section title="This website">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-bone">Hosting.</strong> The site runs on Cloudflare, which processes your IP address
                and the details of each request to deliver the pages and protect the site, and keeps request logs for a
                short time.
              </li>
              <li>
                <strong className="text-bone">The live preview (Try).</strong> The DJ name you type is sent to this site’s
                server, which looks it up in 1001Tracklists’ public search and keeps the result for up to one hour so repeat
                searches are fast. Cloudflare’s request logs can include the name you searched for.
              </li>
              <li>
                <strong className="text-bone">Optional: visits and session replay.</strong> With your OK, the site counts page
                visits (the page address without anything after “?”, the site you came from without its address, your
                browser, device type and screen size, and which installer you pick) and records anonymous replays of how the
                page is used: scrolling, clicks and what is on screen. Everything you type is hidden in replays, and the live
                preview’s form and results are left out completely. Nothing of this is loaded until you choose; “Privacy
                settings” at the bottom of every page changes your choice.
              </li>
            </ul>
          </Section>

          <Section title="Who processes the optional data">
            <p>
              Usage analytics, error reports and replays are processed for the developer by PostHog, in its EU cloud
              (servers in Frankfurt, Germany). Underset asks PostHog not to keep IP addresses and not to look up your
              location. PostHog keeps events for one year and replays for 30 days, after which they are deleted.
              PostHog may give its staff or sub-processors outside the EU access under the safeguards in its data
              processing agreement (EU standard contractual clauses).
            </p>
          </Section>

          <Section title="Why, and on what basis">
            <p>
              The optional data helps find bugs and see which parts of Underset are worth improving. It is processed only
              with your consent (GDPR article 6(1)(a)), which you can withdraw at any time; withdrawing doesn’t affect what
              was sent before. What the app and the site need to work (the requests listed above) is processed to provide
              the service you asked for.
            </p>
          </Section>

          <Section title="Cookies and storage">
            <p>
              The site remembers your privacy choice in your browser’s local storage. Only after you say yes, PostHog
              stores an ID in a cookie and in local storage (names starting with “ph_”) to tell visits apart; saying no
              later removes them. The site uses no advertising or third-party tracking cookies.
            </p>
          </Section>

          <Section title="Your rights">
            <p>
              You can ask to see, correct or delete your data, to restrict or object to its use, or to receive it in a
              portable form, by writing to{' '}
              <a href={`mailto:${CONTACT}`} className="text-bone underline decoration-groove underline-offset-4 hover:decoration-acid">
                {CONTACT}
              </a>
              . Because the optional data is tied only to a random ID, it may not be possible to tell which data is yours;
              turning sharing off deletes that ID, so nothing new can be linked to you. You also have the right to
              complain to a data protection authority; in Romania that is ANSPDCP (
              <a href="https://www.dataprotection.ro" className="text-bone underline decoration-groove underline-offset-4 hover:decoration-acid">
                dataprotection.ro
              </a>
              ).
            </p>
          </Section>

          <Section title="Children">
            <p>Underset is not meant for children under 16 and does not knowingly collect their data.</p>
          </Section>

          <Section title="Changes">
            <p>
              If what is collected changes, this page is updated and the app and the site ask for your choice again. The
              date at the top shows the latest version.
            </p>
          </Section>
        </div>
      </main>
      <Footer home={HOME_URL} />
    </>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold text-bone">{title}</h2>
      <div className="mt-3 space-y-3 text-[1.0625rem] leading-relaxed text-dust">{children}</div>
    </section>
  )
}
