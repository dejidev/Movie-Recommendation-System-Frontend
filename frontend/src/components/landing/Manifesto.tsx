import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { cn } from '../../lib/cn'

// *word* = highlighted in gold.
const TEXT =
  'Find what’s *worth* watching. See what the world is playing and what people here can’t stop talking about. *Recommend* what moved you. *Argue* about the ending. Spoilers stay hidden until you ask.'

/** Big statement whose words light up one by one as you scroll through it. */
export function Manifesto() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.fromTo(
        '.m-word',
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom 55%', scrub: true },
        },
      )
      gsap.from('.m-kicker', {
        opacity: 0,
        y: 20,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 80%' },
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-label="What this is" className="relative mx-auto max-w-6xl px-5 py-32 sm:px-8 sm:py-48">
      <p className="m-kicker mb-10 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">
        <span className="h-px w-12 bg-accent" /> The idea
      </p>
      <p className="font-display text-[clamp(1.9rem,4.6vw,4rem)] font-semibold leading-[1.12] tracking-tight" aria-label={TEXT.replaceAll('*', '')}>
        {TEXT.split(' ').map((raw, i) => {
          const gold = raw.startsWith('*')
          const word = raw.replaceAll('*', '')
          return (
            <span key={i} aria-hidden className={cn('m-word inline-block', gold && 'text-gold')}>
              {word}&nbsp;
            </span>
          )
        })}
      </p>
    </section>
  )
}
