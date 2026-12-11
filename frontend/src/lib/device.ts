/** True when the browser can create a WebGL context. */
export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Rough device capability, used to scale 3D work down on phones and low-power machines. */
export function getPerfTier() {
  const small = window.matchMedia('(max-width: 767px)').matches
  const cores = navigator.hardwareConcurrency ?? 8
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  const low = cores <= 4 || memory <= 4
  return {
    small,
    low,
    posterCount: small ? 10 : 16,
    /** Bloom & vignette post-processing. */
    effects: !small && !low,
  }
}
