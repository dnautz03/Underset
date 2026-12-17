import { LazyMotion, MotionConfig } from 'motion/react'
import { SiteNav } from './components/site/SiteNav'
import { VinylHero } from './components/hero/VinylHero'
import { DiscoveryShowcase, FeatureGrid } from './components/showcase/Showcases'
import { CompactFaq } from './components/site/CompactFaq'
import { SiteFooter } from './components/site/SiteFooter'

const loadFeatures = () => import('./lib/motion-features').then((r) => r.default)

/** Homepage: nav · hero · Discovery Mode · the 2 × 2 grid · FAQ · footer. Nothing else. */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion strict features={loadFeatures}>
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-acid px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteNav />
        <main id="main">
          <VinylHero />
          <DiscoveryShowcase />
          <FeatureGrid />
          <CompactFaq />
        </main>
        <SiteFooter />
      </LazyMotion>
    </MotionConfig>
  )
}
