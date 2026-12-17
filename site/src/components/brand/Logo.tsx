/**
 * The Underset mark, traced from the app icon (app/ui/assets/icon.png, 1024 px):
 * four rounded bars, 88 px wide, in the icon's own colours. The viewBox crops the
 * icon's dark tile so the mark sits on any background.
 */
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="205 205 614 614" className={className} aria-hidden>
      <rect x="205" y="512" width="88" height="306" rx="44" fill="#FF8A4C" />
      <rect x="380" y="297" width="88" height="521" rx="44" fill="#FF8A4C" />
      <rect x="556" y="420" width="88" height="398" rx="44" fill="#63D9A8" />
      <rect x="731" y="205" width="88" height="613" rx="44" fill="#E9EFEB" />
    </svg>
  )
}

export function Logo({ href = '/', className = '' }: { href?: string; className?: string }) {
  return (
    <a href={href} className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Underset home">
      <LogoMark className="size-[18px]" />
      <span className="logo-word font-display text-[0.98rem] font-bold tracking-[-0.01em] uppercase [font-stretch:115%]">Underset</span>
    </a>
  )
}
