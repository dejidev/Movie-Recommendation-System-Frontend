import { useId, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Bookmark, Eye, MessageSquare, ThumbsDown, ThumbsUp } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { recommendPercent } from '../../../lib/movieFormat'
import { ease } from '../../../theme/motion'
import type { MovieStats } from '../../../types/api'
import { CountUp, RevealGroup, RevealItem } from '../../motion'
import { Skeleton } from '../../ui'
import { SectionHeading } from './SectionHeading'

/** What this community thinks: the recommend score, the split, and how many have seen it. */
export function CommunityPulse({ stats }: { stats: MovieStats | undefined }) {
  return (
    <section>
      <SectionHeading eyebrow="Community pulse" title="What members think" />
      {stats ? <Pulse stats={stats} /> : <PulseSkeleton />}
    </section>
  )
}

function Pulse({ stats }: { stats: MovieStats }) {
  const percent = recommendPercent(stats)
  const votes = stats.thumbsUp + stats.thumbsDown

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="glass relative flex flex-col items-center justify-center overflow-hidden rounded-3xl p-8 text-center">
        <div className="pointer-events-none absolute -top-24 left-1/2 size-64 -translate-x-1/2 rounded-full bg-[rgb(var(--tint)/0.18)] blur-3xl" />
        <VerdictRing percent={percent} />
        {percent === null ? (
          <>
            <p className="mt-6 font-display text-xl font-semibold">No verdict yet</p>
            <p className="mt-2 max-w-xs text-sm text-muted">Nobody here has given it a 👍 or 👎. Seen it? Be the first to call it.</p>
          </>
        ) : (
          <>
            <p className="mt-6 font-display text-xl font-semibold">{verdictLabel(percent)}</p>
            <p className="mt-2 text-sm text-muted">
              From <CountUp value={votes} /> {votes === 1 ? 'vote' : 'votes'}
            </p>
            <SplitBar up={stats.thumbsUp} down={stats.thumbsDown} />
          </>
        )}
      </div>

      <RevealGroup className="grid grid-cols-2 gap-3 sm:gap-4">
        <Tile icon={<Eye />} label="Watched it" value={stats.watched} />
        <Tile icon={<Bookmark />} label="On watchlists" value={stats.inWatchlists} />
        <Tile icon={<ThumbsUp />} label="Recommend" value={stats.thumbsUp} tone="accent" />
        <Tile icon={<ThumbsDown />} label="Not for them" value={stats.thumbsDown} tone="cool" />
        <Tile icon={<MessageSquare />} label="Comments" value={stats.comments} className="col-span-2" />
      </RevealGroup>
    </div>
  )
}

function verdictLabel(p: number) {
  if (p >= 85) return 'Community favourite'
  if (p >= 70) return 'Widely recommended'
  if (p >= 50) return 'Mostly positive'
  if (p >= 30) return 'Divisive'
  return 'Mostly skipped'
}

function VerdictRing({ percent }: { percent: number | null }) {
  const gradient = useId()
  const r = 64
  const c = 2 * Math.PI * r
  const value = percent ?? 0
  return (
    <div className="relative grid size-44 place-items-center">
      <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90">
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-accent-strong, #ffd27a)" />
            <stop offset="1" stopColor="var(--color-accent)" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth="10" />
        {/* Tick marks */}
        {Array.from({ length: 40 }, (_, i) => (
          <line
            key={i}
            x1="80"
            y1="4"
            x2="80"
            y2={i % 5 === 0 ? 10 : 7}
            stroke="rgb(255 255 255 / 0.15)"
            strokeWidth="1"
            transform={`rotate(${i * 9} 80 80)`}
          />
        ))}
        <motion.circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke={`url(#${gradient})`}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - value / 100) }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.8, ease: ease.cinematic }}
          style={{ filter: 'drop-shadow(0 0 10px rgb(242 181 68 / 0.45))' }}
        />
      </svg>
      <div className="relative text-center">
        {percent === null ? (
          <span className="font-display text-4xl font-semibold text-subtle">—</span>
        ) : (
          <span className="text-gold font-display text-5xl font-semibold tabular-nums">
            <CountUp value={percent} duration={1.8} />%
          </span>
        )}
        <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.25em] text-subtle">recommend</span>
      </div>
    </div>
  )
}

function SplitBar({ up, down }: { up: number; down: number }) {
  const total = up + down || 1
  return (
    <div className="mt-6 w-full max-w-xs">
      <div className="flex h-2 overflow-hidden rounded-full bg-white/5">
        <motion.div
          className="h-full rounded-l-full bg-gradient-to-r from-accent-strong to-accent"
          initial={{ width: 0 }}
          whileInView={{ width: `${(up / total) * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, delay: 0.3, ease: ease.cinematic }}
        />
        <motion.div
          className="ml-auto h-full rounded-r-full bg-cool/70"
          initial={{ width: 0 }}
          whileInView={{ width: `${(down / total) * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, delay: 0.3, ease: ease.cinematic }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs tabular-nums text-subtle">
        <span className="text-accent">👍 {up.toLocaleString()}</span>
        <span className="text-cool">{down.toLocaleString()} 👎</span>
      </div>
    </div>
  )
}

function Tile({
  icon,
  label,
  value,
  tone,
  className,
}: {
  icon: ReactNode
  label: string
  value: number
  tone?: 'accent' | 'cool'
  className?: string
}) {
  return (
    <RevealItem className={cn('h-full', className)}>
      <div className="glass group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 transition-colors duration-500 hover:border-line-strong sm:p-6">
        <span
          className={cn(
            'grid size-10 place-items-center rounded-2xl border border-line bg-white/5 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 [&_svg]:size-[18px]',
            tone === 'accent' ? 'text-accent' : tone === 'cool' ? 'text-cool' : 'text-fg/80',
          )}
        >
          {icon}
        </span>
        <div className="mt-6">
          <CountUp value={value} className="block font-display text-3xl font-semibold tabular-nums sm:text-4xl" />
          <p className="mt-1 text-sm text-muted">{label}</p>
        </div>
      </div>
    </RevealItem>
  )
}

function PulseSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Skeleton className="h-80 rounded-3xl" />
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-3xl" />
        ))}
      </div>
    </div>
  )
}
