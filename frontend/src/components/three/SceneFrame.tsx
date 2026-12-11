import { Suspense, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { getPerfTier, hasWebGL } from '../../lib/device'
import { useInViewport } from '../../hooks/useInViewport'

export type SceneTier = ReturnType<typeof getPerfTier>

type SceneFrameProps = {
  /** The (lazy) 3D scene. `active` is false while off-screen so it can stop rendering. */
  children: (props: { active: boolean; tier: SceneTier }) => ReactNode
  /** Shown without WebGL, with reduced motion, and while the scene's code loads. */
  fallback: ReactNode
  className?: string
}

/**
 * Shared wrapper for every 3D scene: decides whether 3D runs at all, pauses it off-screen,
 * scales it to the device, and fades it in once its code has loaded.
 */
export function SceneFrame({ children, fallback, className }: SceneFrameProps) {
  const ref = useRef<HTMLDivElement>(null)
  const active = useInViewport(ref)
  const reduced = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const [tier] = useState(getPerfTier)
  const use3D = webgl && !reduced

  return (
    <div ref={ref} className={className} aria-hidden>
      {use3D ? (
        <Suspense fallback={fallback}>
          <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
            {children({ active, tier })}
          </motion.div>
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  )
}
