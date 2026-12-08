import { useRef } from 'react'
import { useInView } from 'motion/react'
import { cn } from '@/lib/utils'
import { useReducedMotion } from '@/lib/use-reduced-motion'
import { useHydrated, useIdle, useMedia } from '@/lib/use-media'
import { CHAPTERS, type Chapter } from '@/components/story/chapters'
import { Stage } from '@/components/story/Stage'
import { useBeatLoop, useStoryProgress } from '@/components/story/useStory'

/**
 * Search → Discover → Listen → Collect → Stay ahead.
 *
 * Desktop (lg+): the copy scrolls normally on the left; the stage on the right is sticky
 * and plays the chapter whose copy is in the middle of the screen. Nothing hijacks the
 * scroll: it is a plain tall section with position: sticky.
 * Phones and tablets: each chapter is its copy followed by its own stage, which plays
 * its beats on a timer while on screen.
 * All copy is real HTML (prerendered), so it reads without JavaScript.
 */
export function Story() {
  const steps = useRef<HTMLDivElement>(null)
  const stageWrap = useRef<HTMLDivElement>(null)
  const { chapter, beat } = useStoryProgress(steps)
  const stageOnScreen = useInView(stageWrap, { margin: '-10% 0px -10% 0px' })
  // the stages are illustrations (aria-hidden): only the layout in use renders one, after hydration
  const desktop = useMedia('(min-width: 1024px)')
  // mount it in an idle moment after load (or when it comes near), so the cost never lands mid-scroll
  const near = useInView(stageWrap, { once: true, margin: '100% 0px 100% 0px' })
  const idle = useIdle()

  const goTo = (i: number) => {
    const el = steps.current?.children[i] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <section id="discover" aria-labelledby="discover-title" className="relative mx-auto max-w-[90rem] scroll-mt-16 px-5 sm:px-8 lg:px-12">
      <h2 id="discover-title" className="sr-only">
        What Underset does after the search: Hidden Gems, Discovery Mode, Crates and Release Radar
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-x-12">
        {/* copy: one block per chapter */}
        {/* the bottom padding keeps the stage pinned until the last chapter has played out */}
        <div className="lg:col-span-5 lg:pb-[35svh]">
          <div ref={steps}>
            {CHAPTERS.map((c, i) => (
              <ChapterCopy key={c.key} chapter={c} index={i} active={chapter === i} phone={!desktop} />
            ))}
          </div>
        </div>

        {/* the sticky stage (desktop only) */}
        <div className="hidden lg:col-span-7 lg:block">
          <div ref={stageWrap} className="sticky top-0 flex h-[100svh] flex-col justify-center gap-5 py-20">
            {desktop && (near || idle) ? (
              <Stage chapter={chapter} beat={beat} running={stageOnScreen} className="h-[min(580px,70svh)] w-full" />
            ) : (
              <div className="h-[min(580px,70svh)] w-full rounded-[22px] border border-groove bg-[#0f110e]" />
            )}
            <nav aria-label="Story chapters" className="flex gap-4 xl:gap-6">
              {CHAPTERS.map((c, i) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={chapter === i ? 'step' : undefined}
                  className="group relative flex-1 pt-3 text-left"
                >
                  <span className="absolute inset-x-0 top-0 h-px bg-groove" />
                  <span
                    className="absolute top-0 left-0 h-px bg-acid transition-[width] duration-500 ease-out-expo"
                    style={{ width: chapter > i ? '100%' : chapter === i ? `${((beat + 1) / c.beats) * 100}%` : '0%' }}
                  />
                  <span
                    className={cn(
                      'block truncate font-label text-[0.6875rem] tracking-[0.06em] uppercase transition-colors duration-300',
                      chapter === i ? 'text-bone' : 'text-dust group-hover:text-bone',
                    )}
                  >
                    <span className="tabular-nums">{String(i + 1).padStart(2, '0')}</span> {c.label}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  )
}

function ChapterCopy({ chapter, index, active, phone }: { chapter: Chapter; index: number; active: boolean; phone: boolean }) {
  return (
    <article
      aria-labelledby={`ch-${chapter.key}`}
      className="flex flex-col justify-center py-16 sm:py-20 lg:min-h-[100svh] lg:py-0"
    >
      <div className={cn('transition-opacity duration-500 ease-out-expo lg:opacity-30', active && 'lg:opacity-100')}>
        <p className="plate w-fit font-label text-xs tracking-[0.06em] text-dust uppercase">
          <span className="text-acid tabular-nums">{String(index + 1).padStart(2, '0')}</span> · {chapter.label}
        </p>
        <h3 id={`ch-${chapter.key}`} className="type-display mt-5 max-w-[11ch] text-[clamp(2.25rem,7vw,4rem)] uppercase lg:text-[min(4rem,4.4vw)]">
          <span className="plate">{chapter.title}</span>
        </h3>
        <p className="plate mt-6 w-fit max-w-[30ch] text-[1.125rem] leading-snug text-bone sm:text-[1.25rem]">{chapter.copy}</p>
        <p className="plate mt-4 w-fit max-w-[44ch] text-[1rem] leading-relaxed text-dust">{chapter.detail}</p>
      </div>
      <PhoneStage index={index} enabled={phone} />
    </article>
  )
}

/** Below lg: the chapter's own stage, right under its copy. */
function PhoneStage({ index, enabled }: { index: number; enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-15% 0px -15% 0px' })
  const near = useInView(ref, { once: true, margin: '80% 0px 80% 0px' })
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const beat = useBeatLoop(CHAPTERS[index].beats, inView, reduced)
  const size = 'h-[480px] w-full sm:h-[540px]'
  return (
    <div ref={ref} className="mt-10 lg:hidden" aria-hidden>
      {hydrated && enabled && near ? (
        <Stage chapter={index} beat={beat} running={inView} className={size} />
      ) : (
        <div className={cn(size, 'rounded-[22px] border border-groove bg-[#0f110e]')} />
      )}
    </div>
  )
}
