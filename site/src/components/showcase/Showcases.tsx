import type { ReactNode } from 'react'
import { featureBySlug, featureUrl } from '@/lib/features'
import { ShowcaseActions, type Tone } from '@/components/brand/Actions'
import { Shot } from './Shot'

/**
 * Discovery Mode (full width) and the 2 × 2 grid. Still on purpose: the work is
 * done by type, proportion and the real product. Names and lines come from the
 * feature registry (lib/features.ts).
 */

function Heading({ slug, tone, size, level = 2 }: { slug: string; tone: Tone; size: 'xl' | 'lg'; level?: 2 | 3 }) {
  const f = featureBySlug(slug)!
  const H = level === 2 ? 'h2' : 'h3'
  return (
    <div className="flex flex-col items-center text-center">
      <H id={`${slug}-title`} className={`type-display showcase-title showcase-title-${size} uppercase`}>
        {f.name}
      </H>
      <p className={`showcase-line showcase-line-${size} ${tone === 'light' ? 'text-night/80' : 'text-bone/80'}`}>{f.line}</p>
      <div className={size === 'xl' ? 'mt-7' : 'mt-5'}>
        <ShowcaseActions href={featureUrl(slug)} tone={tone} name={f.name} />
      </div>
    </div>
  )
}

export function DiscoveryShowcase() {
  return (
    <section aria-labelledby="discovery-mode-title" className="showcase-discovery tone-light">
      <div className="px-5 pt-14 sm:px-8 sm:pt-20">
        <Heading slug="discovery-mode" tone="light" size="xl" />
      </div>
      <div className="discovery-frame">
        <div className="discovery-window">
          <Shot name="discovery" />
        </div>
      </div>
    </section>
  )
}

function Tile({ slug, tone, children }: { slug: string; tone: Tone; children: ReactNode }) {
  return (
    <section aria-labelledby={`${slug}-title`} className={`tile tile-${slug} ${tone === 'light' ? 'tone-light' : 'tone-dark'}`}>
      <div className="tile-copy">
        <Heading slug={slug} tone={tone} size="lg" level={3} />
      </div>
      <div className="tile-visual">{children}</div>
    </section>
  )
}

export function FeatureGrid() {
  return (
    <div className="feature-grid">
      <h2 className="sr-only">More in Underset</h2>
      <Tile slug="hidden-gems" tone="dark">
        <div className="gems-frame">
          <Shot name="gems" />
        </div>
      </Tile>
      <Tile slug="release-radar" tone="light">
        <div className="radar-frame">
          <Shot name="radar" />
        </div>
      </Tile>
      <Tile slug="crates" tone="light">
        <div className="crates-stage">
          <div className="crates-covers">
            <Shot name="covers" />
          </div>
          <div className="crates-list">
            <Shot name="crates" />
          </div>
        </div>
      </Tile>
      <Tile slug="dj-dna" tone="dark">
        <div className="dna-stage">
          <div className="dna-persona">
            <Shot name="dnaPersona" />
          </div>
          <div className="dna-bars">
            <Shot name="dnaBars" />
          </div>
        </div>
      </Tile>
    </div>
  )
}
