import { lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import { useLandingPosters } from '../../hooks/useLandingPosters'
import { ease } from '../../theme/motion'
import { AnimatedOutlet } from '../layout/AnimatedOutlet'
import { FullPageLoader } from '../layout/FullPageLoader'
import { Logo } from '../layout/Logo'
import { SceneFrame } from '../three/SceneFrame'
import { PosterWall } from './PosterWall'

const ProjectorScene = lazy(() => import('../three/ProjectorScene'))

const taglines: { prefix: string; kicker: string; line: string }[] = [
  { prefix: '/login', kicker: 'Members’ entrance', line: 'Welcome back to the dark. Your seat is still warm.' },
  { prefix: '/register', kicker: 'Now admitting', line: 'Every great film finds its audience. Come and join yours.' },
  { prefix: '/forgot-password', kicker: 'Intermission', line: 'Lost the plot? It happens to the best of us.' },
  { prefix: '/reset-password', kicker: 'Second act', line: 'A new password, and the show goes on.' },
  { prefix: '/verify-email', kicker: 'Final checks', line: 'One last step before the lights go down.' },
]

/**
 * Split screen for the account pages: the form on the left, the projector scene on the right.
 * On phones the posters drift behind the form instead.
 */
export function AuthLayout() {
  const { pathname } = useLocation()
  const { posters } = useLandingPosters()
  const tagline = taglines.find((t) => pathname.startsWith(t.prefix)) ?? taglines[0]

  return (
    <div className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {/* Phone / tablet backdrop */}
      <div className="fixed inset-0 -z-10 lg:hidden">
        <PosterWall posters={posters} className="opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-bg/80 via-bg/90 to-bg" />
      </div>

      <div className="relative flex min-h-dvh flex-col px-5 py-5 sm:px-10 sm:py-8">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <Link to="/" className="group flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" /> Back to site
          </Link>
        </header>
        <main id="main" tabIndex={-1} className="flex flex-1 items-center justify-center py-12 outline-none">
          <div className="w-full max-w-[440px]">
            <Suspense fallback={<FullPageLoader />}>
              <AnimatedOutlet />
            </Suspense>
          </div>
        </main>
        <p className="text-center text-xs text-subtle lg:text-left">
          We never host movies or link to unofficial copies.
        </p>
      </div>

      <aside className="relative hidden p-3 lg:block">
        <div className="sticky top-3 h-[calc(100dvh-1.5rem)] overflow-hidden rounded-[2rem] border border-line bg-bg">
          <SceneFrame className="absolute inset-0" fallback={<PosterWall posters={posters} className="opacity-40" />}>
            {({ active, tier }) => <ProjectorScene active={active} effects={tier.effects} posters={posters ?? []} />}
          </SceneFrame>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-bg via-bg/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
            <AnimatePresence mode="wait">
              <motion.div
                key={tagline.prefix}
                initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                transition={{ duration: 0.8, ease: ease.cinematic }}
              >
                <p className="mb-4 text-xs font-medium uppercase tracking-[0.35em] text-accent">{tagline.kicker}</p>
                <p className="max-w-lg font-display text-[clamp(2rem,3.2vw,3.25rem)] font-semibold leading-[1.05] tracking-tight">
                  {tagline.line}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </aside>
    </div>
  )
}
