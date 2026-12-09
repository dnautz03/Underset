import { REPO_URL } from '@/lib/links'
import { openPrivacySettings } from '@/lib/analytics'
import { CONFIG, PRIVACY_URL } from '@/lib/privacy'
import { PrivacyBanner } from '../PrivacyBanner'
import { GithubMark } from '../Buttons'
import { Wordmark } from '../Nav'

export function Footer({ home }: { home?: string }) {
  return (
    <footer className="border-t border-groove bg-night">
      <div className="mx-auto flex max-w-[90rem] flex-col gap-8 px-5 py-12 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
        <div className="flex flex-col gap-3">
          <Wordmark href={home} />
          <p className="text-dust">Built for music lovers.</p>
        </div>
        <div className="flex flex-col gap-3 text-sm text-dust lg:items-end">
          <a
            href={REPO_URL}
            className="inline-flex min-h-11 items-center gap-2 text-bone underline decoration-groove underline-offset-4 transition-colors hover:decoration-acid"
          >
            <GithubMark className="size-4" />
            Underset on GitHub
          </a>
          <div className="flex flex-wrap gap-x-5 gap-y-1 lg:justify-end">
            <a href={PRIVACY_URL} className="inline-flex min-h-11 items-center underline decoration-groove underline-offset-4 transition-colors hover:text-bone hover:decoration-acid">
              Privacy Policy
            </a>
            {CONFIG && (
              <button
                type="button"
                onClick={openPrivacySettings}
                className="inline-flex min-h-11 items-center underline decoration-groove underline-offset-4 transition-colors hover:text-bone hover:decoration-acid"
              >
                Privacy settings
              </button>
            )}
          </div>
          <p>© 2026 Underset · Not affiliated with 1001Tracklists, Spotify, SoundCloud or Apple.</p>
        </div>
      </div>
      <PrivacyBanner />
    </footer>
  )
}
