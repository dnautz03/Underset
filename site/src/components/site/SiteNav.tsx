import { useEffect, useRef, useState } from 'react'
import { FEATURES, featureUrl } from '@/lib/features'
import { HOME_URL } from '@/lib/links'
import { Logo } from '@/components/brand/Logo'
import { DownloadButton, TryButton, secondaryButton } from '@/components/brand/Actions'
import { installMagnet } from '@/lib/magnet'
import { TRY_URL } from '@/lib/links'

/**
 * Compact bar: logo, the five features, Download, Try here. Fixed, 48 px.
 * Phones: logo, Download, Try here and a menu button; the menu opens a full-height sheet with the
 * features and Try here. Below 360 px the logo keeps its mark and drops the name.
 */
export function SiteNav({ current }: { current?: string }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(installMagnet, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => wide.matches && setOpen(false)
    document.documentElement.style.overflow = 'hidden'
    // the page behind the open menu is out of reach (focus, screen readers) until it closes
    const behind = [...document.querySelectorAll<HTMLElement>('main, footer')]
    behind.forEach((el) => (el.inert = true))
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.documentElement.style.overflow = ''
      behind.forEach((el) => (el.inert = false))
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  return (
    <>
    <header className="site-nav fixed inset-x-0 top-0 z-50">
      <nav aria-label="Main" className="mx-auto flex h-12 max-w-[64rem] items-center justify-between gap-3 px-4 min-[400px]:px-5 sm:gap-6 sm:px-8">
        <Logo href={HOME_URL} />

        <ul className="hidden items-center gap-6 xl:gap-7 lg:flex">
          {FEATURES.map((f) => (
            <li key={f.slug}>
              <a
                href={featureUrl(f.slug)}
                aria-current={current === f.slug ? 'page' : undefined}
                className="text-[0.8125rem] text-bone/75 transition-colors duration-300 hover:text-bone aria-[current=page]:text-bone"
              >
                {f.name}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5 min-[400px]:gap-2">
          <DownloadButton variant="primary" size="sm" />
          <TryButton size="sm" />
          <button
            ref={button}
            type="button"
            className="nav-burger -mr-2 grid size-10 place-items-center lg:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden className="nav-burger-lines" data-open={open} />
          </button>
        </div>
      </nav>
    </header>

    {/* Outside the header: its backdrop-filter would contain a fixed child */}
    {/* Always in the page so closing can animate; visibility (CSS) keeps it out of reach when closed */}
    <div id="site-menu" className="nav-sheet z-40 lg:hidden" data-open={open} inert={!open}>
        <ul className="mx-auto flex max-w-[64rem] flex-col px-5 pt-6 sm:px-8">
          {FEATURES.map((f, i) => (
            <li key={f.slug} style={{ ['--i' as string]: i }}>
              <a
                href={featureUrl(f.slug)}
                onClick={() => setOpen(false)}
                className="block py-2.5 font-display text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-bone uppercase [font-stretch:115%]"
              >
                {f.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="mx-auto max-w-[64rem] px-5 pt-8 pb-10 sm:px-8">
          <a
            href={TRY_URL}
            onClick={() => setOpen(false)}
            className={`nav-sheet-try ${secondaryButton('dark')}`}
          >
            Try here
          </a>
          <p className="nav-sheet-try mt-3 max-w-[34ch] text-[0.875rem] text-dust">
            See any DJ’s sets right here, on any device. No download.
          </p>
        </div>
    </div>
    </>
  )
}
