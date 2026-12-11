import type { ReactNode } from 'react'
import { Reveal, TextReveal } from '../motion'

type PageHeaderProps = {
  eyebrow: string
  title: string
  intro?: ReactNode
  /** Controls under the intro (tabs, toggles). */
  children?: ReactNode
  /** Colour of the ambient glow behind the title. */
  glow?: 'accent' | 'cool'
}

/** The opening of a list page: eyebrow, big masked title, a line of context, then its controls. */
export function PageHeader({ eyebrow, title, intro, children, glow = 'accent' }: PageHeaderProps) {
  return (
    <header className="relative mx-auto max-w-7xl px-5 pb-10 pt-8 sm:px-8 sm:pt-14">
      <div
        aria-hidden
        className={`pointer-events-none absolute -top-40 left-0 -z-10 h-[420px] w-[720px] rounded-full blur-[140px] ${glow === 'accent' ? 'bg-accent/[0.08]' : 'bg-cool/[0.10]'}`}
      />
      <Reveal y={10}>
        <p className="mb-5 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">
          <span className="h-px w-12 bg-accent" /> {eyebrow}
        </p>
      </Reveal>
      <TextReveal key={title} as="h1" text={title} immediate className="max-w-4xl text-display font-bold" />
      {intro && (
        <Reveal delay={0.15} y={10} className="mt-5 max-w-2xl leading-relaxed text-muted">
          {intro}
        </Reveal>
      )}
      {children && (
        <Reveal delay={0.25} y={10} className="mt-8 flex flex-wrap items-center gap-4">
          {children}
        </Reveal>
      )}
    </header>
  )
}
