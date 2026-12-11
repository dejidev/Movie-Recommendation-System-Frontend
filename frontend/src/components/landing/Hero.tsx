import { lazy, Suspense, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, MousePointer2, Play } from 'lucide-react'
import { gsap, useGSAP } from '../../lib/gsap'
import { getPerfTier, hasWebGL } from '../../lib/device'
import { posterArtDataUrl, type LandingPoster } from '../../lib/posterArt'
import { useFontsReady } from '../../hooks/useFontsReady'
import { useInViewport } from '../../hooks/useInViewport'
import { useLandingPosters } from '../../hooks/useLandingPosters'
import { duration, ease } from '../../theme/motion'
import { heroState } from '../three/heroState'
import { TextReveal } from '../motion'
import { Badge, Button } from '../ui'

const PosterRingScene = lazy(() => import('../three/PosterRingScene'))

/**
 * Full-screen opening: a 3D ring of trending posters behind the headline.
 * Pinned while you scroll, so the camera can push through the ring before the page moves on.
 */
export function Hero({ ready }: { ready: boolean }) {
  const section = useRef<HTMLElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const fontsReady = useFontsReady()
  const onScreen = useInViewport(section)
  const { posters, isSample } = useLandingPosters()
  const [hovered, setHovered] = useState<LandingPoster | null>(null)
  const [tier] = useState(getPerfTier)
  const [webgl] = useState(hasWebGL)
  const dragging = useRef<number | null>(null)

  const ringPosters = useMemo(() => {
    if (!posters) return null
    return Array.from({ length: tier.posterCount }, (_, i) => posters[i % posters.length])
  }, [posters, tier.posterCount])

  useGSAP(
    () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: '+=110%',
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            heroState.progress = self.progress
          },
        },
      })
      tl.to(copy.current, { yPercent: -18, opacity: 0, ease: 'power1.in', duration: 0.55 }, 0)
        .to('.hero-chrome', { opacity: 0, duration: 0.3 }, 0)
        .to('.hero-fade', { opacity: 1, duration: 0.4 }, 0.6)
      return () => {
        heroState.progress = 0
      }
    },
    { scope: section },
  )

  function onPointerMove(e: PointerEvent<HTMLElement>) {
    heroState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
    heroState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    if (dragging.current !== null) {
      const dx = e.clientX - dragging.current
      dragging.current = e.clientX
      heroState.dragDistance += Math.abs(dx)
      heroState.spinVelocity = Math.max(-3, Math.min(3, heroState.spinVelocity + dx * 0.0045))
    }
  }

  const show3D = webgl && !reduced
  const wide = !tier.small

  return (
    <section
      ref={section}
      aria-label="Welcome"
      className="relative h-dvh min-h-[640px] touch-pan-y overflow-hidden bg-bg"
      onPointerMove={onPointerMove}
      onPointerDown={(e) => {
        dragging.current = e.clientX
        heroState.dragDistance = 0
      }}
      onPointerUp={() => (dragging.current = null)}
      onPointerLeave={() => (dragging.current = null)}
    >
      {/* Stage */}
      <div className="absolute inset-0">
        {show3D && ringPosters ? (
          <Suspense fallback={null}>
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
            >
              <PosterRingScene
                posters={ringPosters}
                active={onScreen}
                ready={ready}
                still={!!reduced}
                effects={tier.effects}
                offsetX={wide ? 2.4 : 0}
                fontsReady={fontsReady}
                onHover={setHovered}
                onSelect={(p) => p.href && navigate(p.href)}
              />
            </motion.div>
          </Suspense>
        ) : (
          !show3D && posters && <PosterFan posters={posters} ready={ready} />
        )}
        {/* Light behind the headline while 3D loads, and to keep text readable over it */}
        <div className="pointer-events-none absolute -left-40 top-1/3 h-[480px] w-[720px] rounded-full bg-accent/[0.07] blur-[120px]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg via-bg/70 to-transparent md:via-bg/40" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg to-transparent" />
        <div className="hero-fade pointer-events-none absolute inset-0 bg-bg opacity-0" />
      </div>

      {/* Copy */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-24 sm:px-8 md:justify-center md:pb-0">
        <div ref={copy} className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: duration.slow, ease: ease.cinematic, delay: 0.1 }}
          >
            <Badge tone="accent" className="glass">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent" />
                <span className="relative size-1.5 rounded-full bg-accent" />
              </span>
              {isSample ? 'A home for people who love film' : 'Live · Trending worldwide this week'}
            </Badge>
          </motion.div>

          <TextReveal
            as="h1"
            play={ready}
            delay={0.2}
            stagger={0.07}
            text="Where movies find their people."
            className="mt-6 text-hero font-bold"
          />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: duration.slow, ease: ease.cinematic, delay: 0.75 }}
            className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg"
          >
            Discover films, watch trailers, find where to stream them legally, and talk about every twist, with
            spoilers safely tucked away.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: duration.slow, ease: ease.cinematic, delay: 0.9 }}
            className="pointer-events-auto mt-9 flex flex-wrap gap-3"
          >
            <Button asChild size="lg" magnetic>
              <Link to="/register">
                Join the community <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/movies">
                <Play /> Explore movies
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Chrome: scroll cue, drag hint, hovered poster */}
      <motion.div
        className="hero-chrome pointer-events-none absolute inset-x-0 bottom-0 z-10"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.3 }}
      >
        <div className="mx-auto flex max-w-7xl items-end justify-between px-5 pb-6 sm:px-8 sm:pb-8">
          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-subtle">
            <span className="relative h-10 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-accent" />
            </span>
            Scroll
          </div>

          <div className="hidden h-12 items-end text-right md:flex">
            <AnimatePresence mode="wait">
              {hovered ? (
                <motion.div
                  key={hovered.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="text-xs uppercase tracking-[0.3em] text-accent">{hovered.href ? 'Now showing' : 'Sample art'}</p>
                  <p className="mt-1 font-display text-lg font-semibold">
                    {hovered.title}
                    {hovered.year && <span className="ml-2 text-muted">{hovered.year}</span>}
                  </p>
                </motion.div>
              ) : (
                show3D && (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-subtle"
                  >
                    <MousePointer2 className="size-3.5" /> Drag to spin · Click a poster
                  </motion.p>
                )
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

/** 2D stand-in for the ring (no WebGL, or reduced motion): a fanned stack of posters. */
function PosterFan({ posters, ready }: { posters: LandingPoster[]; ready: boolean }) {
  const shown = posters.slice(0, 7)
  return (
    <div className="absolute inset-y-0 right-0 flex w-full items-center justify-center [perspective:1400px] md:w-3/5">
      {shown.map((p, i) => {
        const offset = i - (shown.length - 1) / 2
        return (
          <motion.img
            key={p.id}
            src={p.posterUrl ?? posterArtDataUrl(p)}
            onError={(e) => (e.currentTarget.src = posterArtDataUrl(p))}
            alt=""
            className="absolute aspect-[2/3] w-[clamp(120px,16vw,220px)] rounded-2xl object-cover shadow-panel"
            initial={{ opacity: 0, y: 40 }}
            animate={ready ? { opacity: 1 - Math.abs(offset) * 0.12, y: 0 } : undefined}
            transition={{ duration: 1, ease: ease.cinematic, delay: 0.2 + i * 0.06 }}
            style={{
              x: `${offset * 62}%`,
              rotateY: offset * -14,
              z: -Math.abs(offset) * 120,
              zIndex: 10 - Math.abs(offset),
            }}
          />
        )
      })}
    </div>
  )
}

