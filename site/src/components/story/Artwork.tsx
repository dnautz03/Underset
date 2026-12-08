import { cn } from '@/lib/utils'
import { tint, type Track } from '@/lib/story-data'

/**
 * Track artwork, drawn the way the app does when a cover is missing: a muted
 * monogram tile from the app's own palette, plus a few record grooves.
 * No real covers on the site (they belong to the labels).
 */
export function Artwork({ track, className, grooves = true, round }: { track: Track; className?: string; grooves?: boolean; round?: boolean }) {
  const initials = track.artist
    .split(/\s|&/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
  return (
    <span
      aria-hidden
      className={cn('relative grid aspect-square shrink-0 place-items-center overflow-hidden [container-type:inline-size]', round ? 'rounded-full' : 'rounded-[10%]', className)}
      style={{ backgroundColor: tint(track.id) }}
    >
      {grooves && (
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          {[46, 38, 30, 22].map((r) => (
            <circle key={r} cx="78" cy="80" r={r} fill="none" stroke="#fff" strokeOpacity="0.055" strokeWidth="0.8" />
          ))}
        </svg>
      )}
      <span className="relative font-display text-[30cqw] leading-none font-extrabold tracking-[-0.04em] text-bone/85 [font-stretch:115%]">
        {initials}
      </span>
    </span>
  )
}
