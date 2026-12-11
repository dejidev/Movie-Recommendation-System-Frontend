import type { ReactNode } from 'react'
import { Reveal, TextReveal } from '../motion'

export function AuthHeading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8">
      <Reveal y={10}>
        <p className="mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.35em] text-accent">
          <span className="h-px w-8 bg-accent" /> {kicker}
        </p>
      </Reveal>
      <TextReveal as="h1" text={title} immediate className="text-[clamp(2.2rem,4vw,3.25rem)] font-bold leading-[1.02] tracking-tight" />
      {children && (
        <Reveal delay={0.25} y={10} className="mt-4 leading-relaxed text-muted">
          {children}
        </Reveal>
      )}
    </div>
  )
}

export function OrDivider({ label = 'or with email' }: { label?: string }) {
  return (
    <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.25em] text-subtle">
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  )
}
