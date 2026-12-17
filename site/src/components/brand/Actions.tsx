import { TRY_URL, guideUrl } from '@/lib/links'

/**
 * The two buttons every showcase carries: Learn More (filled) and Download (outlined).
 * `tone` follows the surface: "dark" on night, "light" on bone.
 *
 * Download is one mechanism for the whole site. All four platform variants are in the
 * markup; the inline script in index.html sets <html data-platform> before first paint
 * and CSS shows one (see .cta-v in index.css), so nothing flickers. Windows and macOS
 * go to the install guide, which starts that file (latest release, no version in the
 * URL); phones and anything else go to the guide, which explains it is a desktop app
 * and offers to send the link. The ?os= in the href is what analytics counts.
 */
export type Tone = 'dark' | 'light'
type Size = 'md' | 'sm'

// "magnet": leans a few pixels toward the mouse (lib/magnet.ts)
const base =
  'magnet inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap select-none transition-[background-color,border-color,color,translate,scale] duration-300 ease-out-expo active:scale-[0.97]'
const sizes: Record<Size, string> = {
  md: 'h-11 px-[1.375rem] text-[1.0625rem]',
  sm: 'h-8 px-3.5 text-[0.8125rem]',
}

export function primaryButton(tone: Tone, size: Size = 'md') {
  const look = tone === 'dark' ? 'bg-acid text-night hover:bg-[#d6ff5c] active:bg-acid-deep' : 'bg-night text-bone hover:bg-[#262a22] focus-visible:outline-night'
  return `${base} ${sizes[size]} ${look}`
}

export function secondaryButton(tone: Tone, size: Size = 'md') {
  const look =
    tone === 'dark'
      ? 'border border-bone/45 text-bone hover:border-bone hover:bg-bone/[0.06]'
      : 'border border-night/40 text-night hover:border-night hover:bg-night/[0.05] focus-visible:outline-night'
  return `${base} ${sizes[size]} ${look}`
}

export function DownloadButton({
  tone = 'dark',
  variant = 'secondary',
  size = 'md',
  label = 'Download',
}: {
  tone?: Tone
  variant?: 'primary' | 'secondary'
  size?: Size
  label?: string
}) {
  const cls = variant === 'primary' ? primaryButton(tone, size) : secondaryButton(tone, size)
  return (
    <>
      <a href={guideUrl('windows')} className={`cta-v cta-windows ${cls}`}>
        {label}
      </a>
      <a href={guideUrl('mac')} className={`cta-v cta-mac ${cls}`}>
        {label}
      </a>
      <a href={guideUrl()} className={`cta-v cta-mobile ${cls}`}>
        {label}
      </a>
      <a href={guideUrl()} className={`cta-v cta-other ${cls}`}>
        {label}
      </a>
    </>
  )
}

/** "Try here": the live preview (/try/), a DJ's sets from any device, no download. Outlined, so
 *  Download stays the one filled button beside it. */
export function TryButton({ tone = 'dark', size = 'md', className = '' }: { tone?: Tone; size?: Size; className?: string }) {
  return (
    <a href={TRY_URL} className={`${secondaryButton(tone, size)} ${className}`}>
      Try here
    </a>
  )
}

/** Learn More + Download, centred, on one row. */
export function ShowcaseActions({ href, tone, name }: { href: string; tone: Tone; name: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3.5">
      <a href={href} className={primaryButton(tone)}>
        Learn More<span className="sr-only"> about {name}</span>
      </a>
      <DownloadButton tone={tone} />
    </div>
  )
}
