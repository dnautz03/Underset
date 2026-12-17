import { FEATURES, featureUrl } from '@/lib/features'
import { HOME_URL, REPO_URL, TIKTOK_URL, TRY_URL, guideUrl } from '@/lib/links'
import { openPrivacySettings } from '@/lib/analytics'
import { CONFIG, PRIVACY_URL } from '@/lib/privacy'
import { PrivacyBanner } from '@/components/PrivacyBanner'
import { Logo } from '@/components/brand/Logo'

const link = 'inline-flex min-h-9 items-center text-[0.875rem] text-dust transition-colors duration-300 hover:text-bone'

export function SiteFooter() {
  return (
    <footer className="border-t border-groove">
      <div className="mx-auto max-w-[64rem] px-5 pt-14 pb-10 sm:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo href={HOME_URL} />
            <p className="mt-3 text-[0.875rem] text-dust">Less digging. More mixing.</p>
          </div>

          <nav aria-label="Features">
            <h2 className="mb-2 text-[0.8125rem] font-semibold text-bone">Features</h2>
            <ul>
              {FEATURES.map((f) => (
                <li key={f.slug}>
                  <a href={featureUrl(f.slug)} className={link}>
                    {f.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Underset">
            <h2 className="mb-2 text-[0.8125rem] font-semibold text-bone">Underset</h2>
            <ul>
              <li>
                <a href={guideUrl()} className={link}>
                  Download
                </a>
              </li>
              <li>
                <a href={TRY_URL} className={link}>
                  Live preview
                </a>
              </li>
              <li>
                <a href={REPO_URL} className={link}>
                  GitHub
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Follow">
            <h2 className="mb-2 text-[0.8125rem] font-semibold text-bone">Follow</h2>
            <ul>
              <li>
                <a href={TIKTOK_URL} className={link} rel="me noopener">
                  TikTok
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-groove pt-6 text-[0.8125rem] text-dust md:flex-row md:items-center md:justify-between">
          <p>© 2026 Underset.</p>
          <div className="flex flex-wrap gap-x-5">
            <a href={PRIVACY_URL} className={link}>
              Privacy Policy
            </a>
            {CONFIG && (
              <button type="button" onClick={openPrivacySettings} className={link}>
                Privacy settings
              </button>
            )}
          </div>
        </div>
      </div>
      <PrivacyBanner />
    </footer>
  )
}
