import { featureBySlug } from '@/lib/features'
import { CRATES_FILM, DISCOVERY_FILM, DJ_DNA_FILM, HIDDEN_GEMS_FILM, RELEASE_RADAR_FILM, type Film } from '@/lib/films'
import { SiteNav } from '@/components/site/SiteNav'
import { SiteFooter } from '@/components/site/SiteFooter'
import { DownloadButton } from '@/components/brand/Actions'
import { ScrollFilm } from '@/components/film/ScrollFilm'

/** Features that open with a scroll film (lib/films.ts). */
const FILMS: Record<string, Film> = {
  'discovery-mode': DISCOVERY_FILM,
  'hidden-gems': HIDDEN_GEMS_FILM,
  'release-radar': RELEASE_RADAR_FILM,
  crates: CRATES_FILM,
  'dj-dna': DJ_DNA_FILM,
}

/** After a film, the way to get it: a feature's own line in place of its name and description. */
const OUTROS: Record<string, { line: string; cta: string }> = {
  'hidden-gems': {
    line: 'Find what others overlook.',
    cta: 'Download Underset',
  },
  'release-radar': {
    line: "Be ready for what's next.",
    cta: 'Download Underset',
  },
  crates: {
    line: 'A collection like no other.',
    cta: 'Download Underset',
  },  'dj-dna': {
    line: 'Unmistakably yours.',
    cta: 'Download Underset',
  },
}

/**
 * /features/<slug>/: the feature's film when it has one, then the way to get it.
 * Every feature has its film now; the plain layout below stays as the fallback for a
 * feature added before its film exists.
 */
export default function FeaturePage({ slug }: { slug: string }) {
  const f = featureBySlug(slug)
  if (!f) return null
  const film = FILMS[slug]
  const outro = OUTROS[slug]
  return (
    <>
      {/* Keyboard and screen-reader users can step over the film (many screens of scroll) */}
      <a
        href={film && outro ? '#get' : '#main'}
        className="sr-only z-[60] rounded-full bg-acid px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {film && outro ? 'Skip the film' : 'Skip to content'}
      </a>
      <SiteNav current={slug} />
      <main id="main">
        {film ? (
          <>
            <ScrollFilm film={film} />
            {outro ? (
              <section id="get" tabIndex={-1} className="scroll-mt-12 outline-none flex flex-col items-center px-5 pt-16 pb-32 text-center sm:px-8">
                <h2 className="type-display showcase-title showcase-title-lg max-w-[16ch] uppercase">{outro.line}</h2>
                <div className="mt-10 flex justify-center">
                  <DownloadButton variant="primary" label={outro.cta} />
                </div>
              </section>
            ) : (
              <section className="flex flex-col items-center px-5 pt-10 pb-28 text-center sm:px-8">
                <h2 className="type-display showcase-title showcase-title-lg uppercase">{f.name}</h2>
                <p className="showcase-line showcase-line-xl mt-3 max-w-[34ch] text-bone/80">{f.description}</p>
                <div className="mt-8 flex justify-center">
                  <DownloadButton variant="primary" />
                </div>
              </section>
            )}
          </>
        ) : (
          <div className="flex min-h-[88svh] flex-col items-center justify-center px-5 pt-24 pb-20 text-center sm:px-8">
            <h1 className="type-display showcase-title showcase-title-xl uppercase">{f.name}</h1>
            <p className="showcase-line showcase-line-xl text-bone/80">{f.line}</p>
            <div className="mt-7 flex justify-center">
              <DownloadButton variant="primary" />
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
