import { useEffect, useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { getLenis } from '../../lib/lenis'

type IntroCurtainProps = {
  /** Called as the curtain starts to open, so the hero can begin its entrance. */
  onReveal: () => void
  /** Called when the curtain is fully gone. */
  onFinish: () => void
}

/** "Lights down" opening: a counter runs to 100, the title rises, then the screen splits open. */
export function IntroCurtain({ onReveal, onFinish }: IntroCurtainProps) {
  const root = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)

  // Hold the page still while the curtain is down.
  useEffect(() => {
    const html = document.documentElement
    html.style.overflow = 'hidden'
    getLenis()?.stop()
    return () => {
      html.style.overflow = ''
      getLenis()?.start()
    }
  }, [])

  useGSAP(
    () => {
      const count = { v: 0 }
      gsap
        .timeline({ onComplete: onFinish })
        .to(count, {
          v: 100,
          duration: 1.6,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (counter.current) counter.current.textContent = String(Math.round(count.v)).padStart(3, '0')
          },
        })
        .to('.intro-line', { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
        .from('.intro-word', { yPercent: 115, duration: 1, stagger: 0.09, ease: 'expo.out' }, 0.1)
        .from('.intro-kicker', { opacity: 0, y: 10, duration: 0.6, ease: 'power2.out' }, 0.4)
        .to('.intro-content', { opacity: 0, y: -24, duration: 0.45, ease: 'power2.in' }, 1.65)
        .call(onReveal, [], 1.85)
        .to('.intro-top', { yPercent: -100, duration: 1.15, ease: 'expo.inOut' }, 1.85)
        .to('.intro-bottom', { yPercent: 100, duration: 1.15, ease: 'expo.inOut' }, 1.85)
    },
    { scope: root },
  )

  return (
    <div ref={root} aria-hidden className="fixed inset-0 z-[90]">
      <div className="intro-top absolute inset-x-0 top-0 h-1/2 bg-bg" />
      <div className="intro-bottom absolute inset-x-0 bottom-0 h-1/2 bg-bg" />
      <div className="intro-content absolute inset-0 flex flex-col items-center justify-center px-6">
        <p className="intro-kicker mb-5 text-xs font-medium uppercase tracking-[0.4em] text-accent">Lights down</p>
        <p className="font-display text-[clamp(2.5rem,8vw,6.5rem)] font-bold leading-none tracking-tight">
          {['Movie', 'Community'].map((w) => (
            <span key={w} className="inline-block overflow-hidden pb-2 align-bottom">
              <span className="intro-word inline-block px-[0.12em]">{w}</span>
            </span>
          ))}
        </p>
        <div className="absolute inset-x-6 bottom-10 flex items-end justify-between gap-6 sm:inset-x-12">
          <div className="h-px flex-1 bg-line">
            <div className="intro-line h-px origin-left scale-x-0 bg-accent" />
          </div>
          <span ref={counter} className="font-display text-5xl font-semibold tabular-nums text-fg/90 sm:text-7xl">
            000
          </span>
        </div>
      </div>
    </div>
  )
}
