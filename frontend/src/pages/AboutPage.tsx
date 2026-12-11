import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight, Compass, Flame, MessagesSquare, ShieldCheck, ThumbsUp, Trophy } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { PageHeader } from '../components/layout/PageHeader'
import { TmdbLogo } from '../components/layout/TmdbLogo'
import { Reveal, RevealGroup, RevealItem, TextReveal, TiltCard } from '../components/motion'
import { Button } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ease } from '../theme/motion'

const PILLARS = [
  {
    icon: <Compass />,
    title: 'Discover',
    body: 'Every film on TMDB, searchable by title, genre and year, with trailers, cast and where to watch it legally.',
  },
  {
    icon: <ThumbsUp />,
    title: 'Recommend',
    body: 'Keep a watchlist, mark what you’ve seen and give it a 👍 or 👎. Your votes shape the community’s charts.',
  },
  {
    icon: <MessagesSquare />,
    title: 'Discuss',
    body: 'Threaded conversations on every film, with replies, likes and spoilers tucked safely behind a blur.',
  },
]

const RULES: { title: string; body: string }[] = [
  {
    title: 'We never host films',
    body: 'Nothing is streamed or stored here. Where-to-watch links only ever point to official services.',
  },
  {
    title: 'No piracy links',
    body: 'Comments that share or ask for unofficial copies are removed, and repeat offenders lose their account.',
  },
  {
    title: 'Mark your spoilers',
    body: 'Flip the spoiler switch when you give something away. Others can choose when to read it.',
  },
  {
    title: 'Argue with the take, not the person',
    body: 'Disagree as much as you like. Insults, harassment and hate have no place here.',
  },
  {
    title: 'Vote honestly',
    body: 'One account per person. A 👍 or 👎 should mean you actually watched it.',
  },
  {
    title: 'Admins keep it fair',
    body: 'Admins may remove comments or accounts that break these rules.',
  },
]

/** /about — what this is, the house rules, how the charts work, and the credits our data sources require. */
export default function AboutPage() {
  useDocumentTitle('About & credits')
  const { user } = useAuth()

  return (
    <div className="pb-32">
      <PageHeader
        eyebrow="About"
        title="A home for people who love films"
        intro="Movie Community is a place to find your next film, say what you thought of the last one, and see what people here are watching. It’s run on goodwill and a few simple rules."
      />

      <div className="mx-auto max-w-7xl space-y-28 px-5 sm:space-y-36 sm:px-8">
        {/* Pillars */}
        <RevealGroup className="grid gap-5 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <RevealItem key={p.title}>
              <TiltCard className="h-full rounded-3xl" max={6}>
                <div className="glass relative h-full overflow-hidden rounded-3xl p-7 sm:p-8">
                  <span className="pointer-events-none absolute -right-6 -top-10 font-display text-[9rem] font-bold leading-none text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.06)]">
                    {i + 1}
                  </span>
                  <span className="relative grid size-12 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent [&_svg]:size-5">{p.icon}</span>
                  <h2 className="relative mt-6 font-display text-2xl font-semibold">{p.title}</h2>
                  <p className="relative mt-3 leading-relaxed text-muted">{p.body}</p>
                </div>
              </TiltCard>
            </RevealItem>
          ))}
        </RevealGroup>

        {/* House rules */}
        <section aria-labelledby="rules" className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <Eyebrow>House rules</Eyebrow>
            <TextReveal as="h2" text="Six rules, kept short" className="text-display font-bold" />
            <Reveal delay={0.15} className="mt-5 max-w-sm leading-relaxed text-muted">
              Everything else is common sense. If something here feels wrong, tell an admin.
            </Reveal>
          </div>
          <ol id="rules" className="divide-y divide-line">
            {RULES.map((r, i) => (
              <motion.li
                key={r.title}
                className="group grid grid-cols-[4rem_minmax(0,1fr)] gap-5 py-7 first:pt-0 sm:grid-cols-[5.5rem_minmax(0,1fr)]"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.8, ease: ease.cinematic }}
              >
                <span className="font-display text-5xl font-bold leading-none text-transparent transition-[-webkit-text-stroke-color] duration-500 [-webkit-text-stroke:1.5px_rgb(255_255_255/0.2)] group-hover:[-webkit-text-stroke-color:var(--color-accent)] sm:text-6xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold">{r.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{r.body}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* How the charts work */}
        <section aria-labelledby="charts">
          <Eyebrow>Under the hood</Eyebrow>
          <TextReveal as="h2" text="How the charts work" className="text-display font-bold" />
          <RevealGroup className="mt-12 grid gap-5 md:grid-cols-2">
            <RevealItem>
              <ExplainCard
                icon={<Flame />}
                title="Trending here"
                link={{ to: '/trending', label: 'See the chart' }}
                body={
                  <>
                    Every action members take in the last 7 days earns a film points: <Strong>👍 3</Strong>, <Strong>watched 2</Strong>,{' '}
                    <Strong>comment 2</Strong>, <Strong>👎 1</Strong>, <Strong>added to a watchlist 1</Strong>. Even a 👎 shows people are
                    watching.
                  </>
                }
              />
            </RevealItem>
            <RevealItem>
              <ExplainCard
                icon={<Trophy />}
                title="Most recommended"
                link={{ to: '/top', label: 'See the board' }}
                body={
                  <>
                    Films are ranked by the share of 👍, adjusted for how many people voted (a Wilson score), so{' '}
                    <Strong>95 out of 100</Strong> beats a lucky <Strong>1 out of 1</Strong>. A film needs at least 3 votes to appear.
                  </>
                }
              />
            </RevealItem>
          </RevealGroup>
        </section>

        {/* Credits */}
        <section aria-labelledby="credits">
          <Eyebrow>Credits</Eyebrow>
          <TextReveal as="h2" text="Standing on the shoulders of" className="text-display font-bold" />
          <RevealGroup className="mt-12 grid gap-5 md:grid-cols-2">
            <RevealItem>
              <div className="glass h-full rounded-3xl p-7 sm:p-8">
                <div className="flex h-8 items-center [&_img]:h-5">
                  <TmdbLogo />
                </div>
                <p className="mt-6 font-medium text-fg">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Film details, posters, backdrops, cast, trailers and worldwide trends come from The Movie Database (TMDB), a
                  community-built film and TV database.
                </p>
                <ExternalLink href="https://www.themoviedb.org/">themoviedb.org</ExternalLink>
              </div>
            </RevealItem>
            <RevealItem>
              <div className="glass h-full rounded-3xl p-7 sm:p-8">
                <p className="flex h-8 items-center font-display text-xl font-bold tracking-tight">
                  JustWatch
                </p>
                <p className="mt-6 font-medium text-fg">Where-to-watch data is provided by JustWatch.</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Streaming, rental and purchase options in each country come from JustWatch, through TMDB. We only link to the official
                  services they list.
                </p>
                <ExternalLink href="https://www.justwatch.com/">justwatch.com</ExternalLink>
              </div>
            </RevealItem>
          </RevealGroup>
        </section>

        {/* Close */}
        <Reveal className="glass relative overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-12">
          <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[640px] -translate-x-1/2 rounded-full bg-accent/10 blur-[100px]" />
          <ShieldCheck className="relative mx-auto size-8 text-accent" />
          <p className="relative mx-auto mt-5 max-w-xl text-balance font-display text-3xl font-semibold sm:text-4xl">
            {user ? 'Thanks for being part of it.' : 'Pull up a seat.'}
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/movies">Browse films</Link>
            </Button>
            {!user && (
              <Button asChild size="lg" variant="secondary">
                <Link to="/register">Create a free account</Link>
              </Button>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  )
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <Reveal>
      <p className="mb-5 flex items-center gap-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">
        <span className="h-px w-12 bg-accent" /> {children}
      </p>
    </Reveal>
  )
}

function Strong({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-fg">{children}</span>
}

function ExplainCard({ icon, title, body, link }: { icon: ReactNode; title: string; body: ReactNode; link: { to: string; label: string } }) {
  return (
    <div className="glass flex h-full flex-col rounded-3xl p-7 sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl border border-line bg-white/5 text-accent [&_svg]:size-5">{icon}</span>
      <h3 className="mt-6 font-display text-2xl font-semibold">{title}</h3>
      <p className="mt-3 flex-1 leading-relaxed text-muted">{body}</p>
      <Link to={link.to} className="group mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-accent">
        {link.label} <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </div>
  )
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="group mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
      {children} <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  )
}
