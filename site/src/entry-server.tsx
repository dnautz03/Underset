import { renderToString } from 'react-dom/server'
import App from './App'
import DownloadPage from './DownloadPage'
import TryPage from './TryPage'
import PrivacyPage from './PrivacyPage'
import FeaturePage from './FeaturePage'
import { FEATURES } from './lib/features'

/** Used at build time to prerender each page into its HTML file. */
export function render(page = 'home') {
  if (page.startsWith('feature:')) return renderToString(<FeaturePage slug={page.slice('feature:'.length)} />)
  return renderToString(page === 'download' ? <DownloadPage /> : page === 'try' ? <TryPage /> : page === 'privacy' ? <PrivacyPage /> : <App />)
}

/** Every page the build prerenders: [built html file, page]. */
export const PAGES: [string, string][] = [
  ['index.html', 'home'],
  ['download/index.html', 'download'],
  ['try/index.html', 'try'],
  ['privacy/index.html', 'privacy'],
  ...FEATURES.map((f): [string, string] => [`features/${f.slug}/index.html`, `feature:${f.slug}`]),
]
