import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Billboard, Sparkles } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { drawPosterCanvas, type LandingPoster } from '../../lib/posterArt'
import { ProjectorBeam } from './ProjectorBeam'

// Auth pages: a projector lens glowing in the dark, its beam full of dust, and posters
// drifting through the light (each one brightens as it crosses the beam). Loaded lazily.

const BG = '#07070a'
const LENS = new THREE.Vector3(3.2, 3.6, -6)
const TARGET = new THREE.Vector3(-2.6, -1.8, 3)
const BEAM_DIR = TARGET.clone().sub(LENS).normalize()
const BEAM_LEN = TARGET.distanceTo(LENS)
const SPREAD = 3.4
const damp = THREE.MathUtils.damp
const TEMP = new THREE.Vector3()

export type ProjectorSceneProps = {
  active: boolean
  effects: boolean
  posters: LandingPoster[]
}

export default function ProjectorScene({ active, effects, posters }: ProjectorSceneProps) {
  const floating = useMemo(() => posters.slice(0, effects ? 7 : 4), [posters, effects])
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 10], fov: 38 }}
      gl={{ antialias: !effects, powerPreference: 'high-performance', alpha: false }}
    >
      <color attach="background" args={[BG]} />
      <CameraRig />
      <ProjectorBeam from={LENS.toArray()} to={TARGET.toArray()} spread={SPREAD} intensity={1.25} />
      <LensGlow />
      {floating.map((p, i) => (
        <FloatingPoster key={p.id} poster={p} index={i} count={floating.length} />
      ))}
      {/* Dust caught in the beam, plus a few out-of-focus specks */}
      <Sparkles
        count={effects ? 220 : 90}
        position={LENS.clone().lerp(TARGET, 0.55).toArray()}
        scale={[5, 5, 7]}
        size={2}
        speed={0.18}
        opacity={0.8}
        color="#ffd98a"
      />
      <Sparkles count={effects ? 40 : 15} scale={[14, 10, 6]} size={9} speed={0.08} opacity={0.12} color="#f2b544" />
      {effects && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={1.1} luminanceThreshold={0.75} luminanceSmoothing={0.3} />
          <Vignette offset={0.2} darkness={0.85} />
        </EffectComposer>
      )}
    </Canvas>
  )
}

function CameraRig() {
  useFrame(({ camera, pointer }, delta) => {
    camera.position.x = damp(camera.position.x, pointer.x * 0.7, 2, delta)
    camera.position.y = damp(camera.position.y, pointer.y * 0.45, 2, delta)
    camera.lookAt(0, 0, 0)
  })
  return null
}

const glowFragment = /* glsl */ `
  uniform float uPulse;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float core = pow(max(1.0 - d, 0.0), 6.0) * 3.0;     // hot centre, blooms
    float halo = pow(max(1.0 - d, 0.0), 2.0) * 0.35;
    float g = (core + halo) * uPulse;
    gl_FragColor = vec4(vec3(1.0, 0.8, 0.5) * g, g);
    #include <colorspace_fragment>
  }
`

/** The projector lens: a hot point of light with a soft halo, flickering with the beam. */
function LensGlow() {
  const material = useRef<THREE.ShaderMaterial>(null)
  const [uniforms] = useState(() => ({ uPulse: { value: 1 } }))
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (material.current) material.current.uniforms.uPulse.value = 0.9 + Math.sin(t * 23) * 0.05 + Math.sin(t * 5.1) * 0.05
  })
  return (
    <Billboard position={LENS.toArray()}>
      <mesh>
        <planeGeometry args={[3.2, 3.2]} />
        <shaderMaterial
          ref={material}
          vertexShader="varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
          fragmentShader={glowFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </Billboard>
  )
}

/** How much of the beam's light reaches a point (1 = in the beam's core). */
function beamLight(p: THREE.Vector3) {
  const toP = p.clone().sub(LENS)
  const along = toP.dot(BEAM_DIR)
  if (along <= 0) return 0
  const dist = toP.sub(BEAM_DIR.clone().multiplyScalar(along)).length()
  const radius = (SPREAD * along) / BEAM_LEN
  return 1 - THREE.MathUtils.smoothstep(dist, radius * 0.4, radius * 1.3)
}

function FloatingPoster({ poster, index, count }: { poster: LandingPoster; index: number; count: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const material = useRef<THREE.MeshBasicMaterial>(null)

  // Spread posters through the beam's depth, each with its own drift.
  const seed = useMemo(
    () => ({
      x: -3.5 + (index / Math.max(1, count - 1)) * 6 + (index % 2 ? 0.4 : -0.4),
      z: -4 + ((index * 1.7) % 5),
      y: -4 + ((index * 2.3) % 8),
      speed: 0.18 + (index % 3) * 0.07,
      spin: (index % 2 ? 1 : -1) * (0.1 + (index % 4) * 0.04),
      phase: index * 1.3,
    }),
    [index, count],
  )

  // Generated art first; the real poster replaces it when it loads.
  useEffect(() => {
    const setMap = (tex: THREE.Texture) => {
      if (!material.current) return
      material.current.map = tex
      material.current.needsUpdate = true
    }
    const placeholder = new THREE.CanvasTexture(drawPosterCanvas(poster))
    placeholder.colorSpace = THREE.SRGBColorSpace
    setMap(placeholder)
    let remote: THREE.Texture | null = null
    let cancelled = false
    if (poster.posterUrl) {
      new THREE.TextureLoader().setCrossOrigin('anonymous').load(
        poster.posterUrl,
        (tex) => {
          if (cancelled) return tex.dispose()
          tex.colorSpace = THREE.SRGBColorSpace
          remote = tex
          setMap(tex)
        },
        undefined,
        () => {},
      )
    }
    return () => {
      cancelled = true
      placeholder.dispose()
      remote?.dispose()
    }
  }, [poster])

  useFrame(({ clock }, delta) => {
    if (!mesh.current || !material.current) return
    const t = clock.elapsedTime + seed.phase
    const m = mesh.current
    m.position.y += delta * seed.speed
    if (m.position.y > 5.5) m.position.y = -5.5 // loop back below the frame
    m.position.x = seed.x + Math.sin(t * 0.3) * 0.5
    m.position.z = seed.z + Math.cos(t * 0.25) * 0.4
    m.rotation.set(Math.sin(t * 0.2) * 0.25, Math.sin(t * 0.15) * 0.6 + seed.spin * t * 0.2, Math.sin(t * 0.17) * 0.12)

    // Dim in the dark, glowing in the beam; fade near the top and bottom edges.
    const light = beamLight(TEMP.copy(m.position))
    const edge = 1 - THREE.MathUtils.smoothstep(Math.abs(m.position.y), 3.8, 5.4)
    material.current.color.setScalar(0.12 + light * 1.25)
    material.current.opacity = (0.35 + light * 0.65) * edge
  })

  return (
    <mesh ref={mesh} position={[seed.x, seed.y, seed.z]}>
      <planeGeometry args={[1.3, 1.95]} />
      <meshBasicMaterial ref={material} transparent side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
    </mesh>
  )
}
