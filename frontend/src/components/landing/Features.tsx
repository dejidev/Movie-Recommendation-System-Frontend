import { useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Eye, Heart, MessageCircle, Play, Search, ThumbsDown, ThumbsUp, Tv } from 'lucide-react'
import { gsap, useGSAP } from '../../lib/gsap'
import { cn } from '../../lib/cn'
import { CountUp } from '../motion'

type Feature = { n: string; title: string; body: string; visual: ReactNode }

const features: Feature[] = [
  {
    n: '01',
    title: 'Discover',
    body: 'Search every film on TMDB. Filter by genre, year, rating or what’s new, and every result is shareable by link.',
    visual: <SearchVisual />,
  },
  {
    n: '02',
    title: 'Trailers, theatre-style',
    body: 'Press play and the lights dim. Watch the trailer without leaving the page.',
    visual: <TrailerVisual />,
  },
  {
    n: '03',
    title: 'Where to watch',
    body: 'Netflix, Prime Video, Showmax and more for your country. Official services and legal free sources only, never sketchy links.',
    visual: <ProvidersVisual />,
  },
  {
    n: '04',
    title: 'Recommend',
    body: 'Mark what you’ve watched, give it a 👍 or 👎, and keep a watchlist. The community’s verdict, at a glance.',
    visual: <RecommendVisual />,
  },
  {
    n: '05',
    title: 'Discuss',
    body: 'Threads, replies and likes on every movie. Spoilers are tagged and blurred until you choose to look.',
    visual: <DiscussVisual />,
  },
]

/** Pinned section; on wide screens the panels slide sideways as you scroll down. */
export function Features() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          })
          .to(track.current, { x: () => -distance(), ease: 'none' }, 0)
          .fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)

        // Each panel's visual drifts slightly against the scroll for depth.
        gsap.utils.toArray<HTMLElement>('.f-visual').forEach((el) => {
          gsap.fromTo(el, { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true } })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-label="Features" className="relative overflow-hidden lg:h-dvh">
      <div className="absolute inset-x-0 top-0 hidden h-px bg-line lg:block">
        <div ref={bar} className="h-px origin-left scale-x-0 bg-accent" />
      </div>
      <div
        ref={track}
        className="flex flex-col gap-6 px-5 py-24 sm:px-8 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-8 lg:px-[8vw] lg:py-0"
      >
        <div className="max-w-md shrink-0 lg:mr-16 lg:w-[30vw]">
          <p className="mb-6 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">
            <span className="h-px w-12 bg-accent" /> What you get
          </p>
          <h2 className="text-display font-bold">
            Everything a film lover needs. <span className="text-muted">Nothing they don’t.</span>
          </h2>
        </div>

        {features.map((f) => (
          <article
            key={f.n}
            className="glass group relative flex shrink-0 flex-col overflow-hidden rounded-[2rem] p-7 shadow-panel sm:p-9 lg:h-[min(72vh,600px)] lg:w-[min(42vw,540px)]"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-accent/10 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100" />
            <div className="flex items-baseline justify-between">
              <span className="font-display text-sm font-semibold text-accent">{f.n}</span>
              <span className="text-xs uppercase tracking-[0.3em] text-subtle">Feature</span>
            </div>
            <div className="f-visual my-8 flex min-h-48 flex-1 items-center justify-center">{f.visual}</div>
            <h3 className="font-display text-title font-semibold">{f.title}</h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">{f.body}</p>
          </article>
        ))}
        <div aria-hidden className="hidden w-[4vw] shrink-0 lg:block" />
      </div>
    </section>
  )
}

// ---------- Panel visuals (pure UI mock-ups) ----------

function SearchVisual() {
  const rows = ['Interstellar', 'Inception', 'Insidious']
  return (
    <div className="w-full max-w-xs">
      <div className="flex h-12 items-center gap-3 rounded-xl border border-line-strong bg-white/[0.04] px-4 text-sm">
        <Search className="size-4 text-subtle" />
        <span>
          In<span className="ml-px inline-block h-4 w-px animate-pulse bg-accent align-middle" />
        </span>
      </div>
      <div className="mt-3 space-y-2">
        {rows.map((r, i) => (
          <motion.div
            key={r}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.1 }}
            className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-2"
          >
            <div className={cn('h-10 w-7 rounded-md', ['bg-cool/40', 'bg-accent/40', 'bg-danger/40'][i])} />
            <span className="text-sm">
              <span className="text-accent">In</span>
              {r.slice(2)}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function TrailerVisual() {
  return (
    <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-surface-3 via-surface to-bg">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgb(242_181_68/0.35),transparent_60%)]" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="relative grid size-16 place-items-center rounded-full bg-accent text-accent-ink shadow-glow">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/40" />
          <Play className="relative ml-1 size-6 fill-current" />
        </span>
      </div>
      <div className="absolute inset-x-4 bottom-4 h-1 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full bg-accent"
          initial={{ width: '0%' }}
          whileInView={{ width: '42%' }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

function ProvidersVisual() {
  const providers = [
    { name: 'Netflix', kind: 'Stream' },
    { name: 'Prime Video', kind: 'Stream' },
    { name: 'Showmax', kind: 'Stream' },
    { name: 'Apple TV', kind: 'Rent' },
    { name: 'Tubi', kind: 'Free' },
  ]
  return (
    <div className="w-full max-w-xs space-y-2">
      {providers.map((p, i) => (
        <motion.div
          key={p.name}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="flex items-center justify-between rounded-xl border border-line bg-white/[0.03] px-4 py-2.5"
        >
          <span className="flex items-center gap-3 text-sm">
            <Tv className="size-4 text-accent" /> {p.name}
          </span>
          <span className="text-xs text-subtle">{p.kind}</span>
        </motion.div>
      ))}
      <p className="pt-1 text-right text-[10px] uppercase tracking-[0.2em] text-subtle">Data from JustWatch</p>
    </div>
  )
}

function RecommendVisual() {
  return (
    <div className="text-center">
      <p className="font-display text-[5.5rem] font-bold leading-none tracking-tighter">
        <CountUp value={95} />
        <span className="text-accent">%</span>
      </p>
      <p className="mt-2 text-sm text-muted">recommend · 100 votes</p>
      <div className="mt-6 flex justify-center gap-3">
        {[ThumbsUp, ThumbsDown, Eye].map((Icon, i) => (
          <motion.span
            key={i}
            whileHover={{ scale: 1.12, rotate: i === 0 ? -8 : 0 }}
            className={cn(
              'grid size-12 place-items-center rounded-full border',
              i === 0 ? 'border-accent/40 bg-accent/15 text-accent' : 'border-line bg-white/[0.03] text-muted',
            )}
          >
            <Icon className="size-5" />
          </motion.span>
        ))}
      </div>
    </div>
  )
}

function DiscussVisual() {
  const [revealed, setRevealed] = useState(false)
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
        <div className="flex items-center gap-2 text-xs">
          <span className="grid size-6 place-items-center rounded-full bg-cool/30 font-semibold">A</span>
          <span className="font-medium">Ada</span>
          <span className="text-subtle">· 2h</span>
          <span className="ml-auto rounded-full bg-danger/15 px-2 py-0.5 text-[10px] text-danger">Spoiler</span>
        </div>
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          className="mt-3 block w-full text-left text-sm"
          aria-label={revealed ? 'Hide spoiler' : 'Show spoiler'}
        >
          <span className={cn('block transition-[filter,opacity] duration-500', !revealed && 'select-none opacity-70 blur-[6px]')}>
            The top was still spinning when the screen cut to black.
          </span>
          {!revealed && <span className="mt-2 block text-xs text-accent">Tap to show spoiler</span>}
        </button>
        <div className="mt-3 flex gap-4 text-xs text-muted">
          <span className="flex items-center gap-1">
            <Heart className="size-3.5 fill-danger text-danger" /> 12
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="size-3.5" /> 3 replies
          </span>
        </div>
      </div>
      <div className="ml-6 rounded-2xl border border-line bg-white/[0.02] p-3 text-xs text-muted">
        <span className="font-medium text-fg">Ken</span> · It wobbled. I’m sure of it.
      </div>
    </div>
  )
}
