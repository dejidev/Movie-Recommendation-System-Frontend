import { motion } from 'motion/react'
import { Bookmark, Eye, MessageCircle, ThumbsDown, ThumbsUp } from 'lucide-react'
import { ease } from '../../theme/motion'
import { CountUp, Reveal, TextReveal } from '../motion'

// Matches the backend's "Trending here" scoring.
const signals = [
  { label: 'Recommended 👍', weight: 3, icon: ThumbsUp },
  { label: 'Watched', weight: 2, icon: Eye },
  { label: 'Commented', weight: 2, icon: MessageCircle },
  { label: 'Not for me 👎', weight: 1, icon: ThumbsDown },
  { label: 'Added to watchlist', weight: 1, icon: Bookmark },
]

/** Explains "Trending here": what the community does decides what rises. */
export function HowTrendingWorks() {
  return (
    <section aria-label="How trending here works" className="relative mx-auto max-w-7xl px-5 py-28 sm:px-8 sm:py-40">
      <div className="pointer-events-none absolute right-0 top-1/2 -z-10 h-[420px] w-[620px] -translate-y-1/2 rounded-full bg-cool/[0.08] blur-[120px]" />
      <div className="grid items-center gap-16 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className="mb-5 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">
              <span className="h-px w-12 bg-accent" /> Trending here
            </p>
          </Reveal>
          <TextReveal text="The charts are written by you." className="text-display font-bold" />
          <Reveal delay={0.2} className="mt-6 max-w-md leading-relaxed text-muted">
            Alongside what the world is watching, we rank what <em className="text-fg not-italic">this</em> community
            cares about this week. Every recommendation, watch and comment moves a film up the chart.
          </Reveal>
        </div>

        <Reveal delay={0.1} className="glass rounded-[2rem] p-7 shadow-panel sm:p-10">
          <ul className="space-y-5">
            {signals.map((s, i) => (
              <li key={s.label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2">
                <span className="flex items-center gap-3 text-sm">
                  <s.icon className="size-4 text-accent" /> {s.label}
                </span>
                <span className="font-display text-sm font-semibold tabular-nums text-accent">×{s.weight}</span>
                <div className="col-span-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-accent/60 to-accent"
                    style={{ width: `${(s.weight / 3) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.8 }}
                    transition={{ duration: 1.1, ease: ease.cinematic, delay: 0.1 + i * 0.08 }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-end justify-between gap-4 border-t border-line pt-6">
            <p className="text-sm text-muted">
              This week: 4 👍 · 4 watched · 2 comments
            </p>
            <p className="text-right">
              <span className="block text-xs uppercase tracking-[0.25em] text-subtle">Score</span>
              <span className="font-display text-5xl font-bold text-gold">
                <CountUp value={24} />
              </span>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
