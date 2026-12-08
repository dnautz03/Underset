import { useId } from 'react'
import { AnimatePresence, LayoutGroup, m } from 'motion/react'
import { cn } from '@/lib/utils'
import { DUR, EASE } from '@/lib/motion'
import { CHAPTERS } from './chapters'
import { Sidebar } from './parts'
import { CratesScene } from './scenes/CratesScene'
import { DiscoveryScene } from './scenes/DiscoveryScene'
import { GemsScene } from './scenes/GemsScene'
import { RadarScene } from './scenes/RadarScene'

/**
 * The persistent product stage: an Underset window, rebuilt in HTML in the site's palette.
 * The sidebar stays put while the page inside changes; the gem's artwork (layoutId "hero-art")
 * travels from one scene to the next, so it reads as one track moving through the app.
 */
export function Stage({ chapter, beat, running, className }: { chapter: number; beat: number; running: boolean; className?: string }) {
  const group = useId()
  const c = CHAPTERS[chapter]
  return (
    <LayoutGroup id={group}>
      <div
        aria-hidden
        className={cn(
          'stage @container relative isolate overflow-hidden rounded-[22px] border border-groove bg-[#0f110e] shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)]',
          className,
        )}
      >
        <Sidebar active={c.nav} />
        <div className="absolute inset-y-0 right-0 left-[48px] @lg:left-[60px]">
          <AnimatePresence initial={false}>
            <m.div
              key={c.key}
              className="absolute inset-4 sm:inset-5 @lg:inset-7"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { duration: DUR.scene, ease: EASE, delay: 0.12 } }}
              exit={{ opacity: 0, y: -10, transition: { duration: DUR.fast, ease: EASE } }}
            >
              {c.key === 'gems' && <GemsScene beat={beat} />}
              {c.key === 'discovery' && <DiscoveryScene beat={beat} />}
              {c.key === 'crates' && <CratesScene beat={beat} />}
              {c.key === 'radar' && <RadarScene beat={beat} running={running} />}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  )
}
