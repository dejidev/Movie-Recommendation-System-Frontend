import { lazy, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Search } from 'lucide-react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ease } from '../theme/motion'
import { SceneFrame } from '../components/three/SceneFrame'
import { useQuickSearch } from '../components/search/useQuickSearch'
import { TextReveal } from '../components/motion'
import { Button } from '../components/ui'

const FilmReelScene = lazy(() => import('../components/three/FilmReelScene'))

type ErrorScenePageProps = {
  code: string
  title: string
  description: ReactNode
  actions?: ReactNode
}

/** Full-screen error page over the "lost reel" scene. Used by 404 and 403. */
export function ErrorScenePage({ code, title, description, actions }: ErrorScenePageProps) {
  useDocumentTitle(title)
  const search = useQuickSearch()

  return (
    <section className="relative -mt-24 flex min-h-dvh items-center overflow-hidden">
      <SceneFrame className="absolute inset-0" fallback={<ReelFallback />}>
        {({ active, tier }) => <FilmReelScene active={active} effects={tier.effects} offsetX={tier.small ? 0.6 : 2.6} />}
      </SceneFrame>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg via-bg/75 to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-5 py-32 sm:px-8">
        <div className="max-w-xl">
          <motion.p
            initial={{ opacity: 0, letterSpacing: '0.6em' }}
            animate={{ opacity: 1, letterSpacing: '0.35em' }}
            transition={{ duration: 1.4, ease: ease.cinematic }}
            className="text-xs font-medium uppercase text-accent"
          >
            Error {code}
          </motion.p>
          <motion.p
            aria-hidden
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: ease.cinematic, delay: 0.1 }}
            className="animate-flicker font-display text-[clamp(6rem,20vw,13rem)] font-bold leading-[0.85] tracking-tighter text-gold"
          >
            {code}
          </motion.p>
          <TextReveal as="h1" text={title} immediate delay={0.35} className="mt-4 text-display font-bold" />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: ease.cinematic, delay: 0.7 }}
          >
            <div className="mt-5 max-w-md leading-relaxed text-muted">{description}</div>
            <div className="mt-9 flex flex-wrap gap-3">
              {actions ?? (
                <>
                  <Button asChild size="lg" magnetic>
                    <Link to="/">
                      <ArrowLeft /> Back to the lobby
                    </Link>
                  </Button>
                  <Button size="lg" variant="secondary" onClick={search.open}>
                    <Search /> Search movies
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/** Flat stand-in for the 3D reel (no WebGL, or reduced motion). */
function ReelFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-end overflow-hidden pr-[6vw]">
      <svg viewBox="0 0 200 200" className="size-[min(70vw,520px)] animate-[spin_40s_linear_infinite] text-white/10">
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="100" cy="100" r="66" fill="currentColor" opacity="0.4" />
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2
          return <circle key={i} cx={100 + Math.cos(a) * 58} cy={100 + Math.sin(a) * 58} r="20" fill="#07070a" />
        })}
        <circle cx="100" cy="100" r="8" fill="#07070a" />
      </svg>
      <div className="absolute right-[10vw] top-1/4 size-[420px] rounded-full bg-accent/10 blur-[120px]" />
    </div>
  )
}
