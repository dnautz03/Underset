import { useEffect, useRef, type MouseEvent } from 'react'
import { FAQ } from '@/lib/faq'

const DURATION = 380
const EASING = 'cubic-bezier(0.16, 1, 0.3, 1)'

/**
 * Native <details> accordion: works without JavaScript and with keyboard and
 * screen readers. With JavaScript, answers open and close smoothly and one
 * stays open at a time.
 */
export function CompactFaq() {
  const list = useRef<HTMLDivElement>(null)
  const running = useRef(new WeakMap<HTMLElement, Animation>())

  useEffect(() => {
    list.current?.querySelectorAll('details').forEach((d) => d.removeAttribute('name'))
  }, [])

  function animate(details: HTMLDetailsElement, open: boolean) {
    const body = details.querySelector<HTMLElement>('.faq-body')
    if (!body) return
    details.dataset.expanded = open ? 'true' : 'false'
    running.current.get(body)?.cancel()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.open = open
      return
    }
    const from = details.open ? body.getBoundingClientRect().height : 0
    details.open = true
    const to = open ? body.scrollHeight : 0
    const anim = body.animate(
      [
        { height: `${from}px`, opacity: open ? 0 : 1 },
        { height: `${to}px`, opacity: open ? 1 : 0 },
      ],
      { duration: DURATION, easing: EASING },
    )
    running.current.set(body, anim)
    anim.onfinish = () => {
      running.current.delete(body)
      if (!open) details.open = false
    }
  }

  function onToggle(e: MouseEvent<HTMLElement>) {
    e.preventDefault()
    const details = e.currentTarget.parentElement as HTMLDetailsElement
    const opening = details.dataset.expanded !== 'true'
    if (opening) {
      list.current?.querySelectorAll<HTMLDetailsElement>('details[data-expanded="true"]').forEach((d) => d !== details && animate(d, false))
    }
    animate(details, opening)
  }

  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-[52rem] scroll-mt-16 px-5 pt-28 pb-28 sm:px-8 sm:pt-36 sm:pb-36">
      <h2 id="faq-title" className="type-display text-center text-[clamp(2rem,4.4vw,3rem)] uppercase">
        Questions
      </h2>
      <div ref={list} className="mt-12 sm:mt-16">
        {FAQ.map((item) => (
          <details key={item.q} name="faq" className="faq group border-b border-groove first:border-t">
            <summary
              onClick={onToggle}
              className="flex min-h-[4.25rem] cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden"
            >
              <span className="text-[1.0625rem] font-medium text-bone sm:text-[1.1875rem]">{item.q}</span>
              <span aria-hidden className="faq-mark" />
            </summary>
            <div className="faq-body overflow-hidden">
              <p className="max-w-[60ch] pb-6 text-[1rem] leading-relaxed text-dust sm:text-[1.0625rem]">{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
