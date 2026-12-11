import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { drawPosterCanvas, type LandingPoster } from '../../lib/posterArt'
import { heroState } from './heroState'

// Loaded lazily (its own chunk) by the landing hero. Everything here is decorative:
// the page's real content never waits for it.

const POSTER_W = 1.5
const POSTER_H = 2.25
const GAP = 0.32
const BG = '#07070a'
const damp = THREE.MathUtils.damp

export type PosterRingSceneProps = {
  posters: LandingPoster[]
  /** Render frames (false pauses the loop, e.g. when scrolled away). */
  active: boolean
  /** Start the fly-in once the intro curtain has lifted. */
  ready: boolean
  /** Bloom + vignette. Off on phones and low-power devices. */
  effects: boolean
  /** Shift the ring sideways so it sits beside the headline on wide screens. */
  offsetX: number
  /** No auto-spin or fly-in. */
  still: boolean
  fontsReady: boolean
  onHover: (poster: LandingPoster | null) => void
  onSelect: (poster: LandingPoster) => void
}

export default function PosterRingScene({ active, effects, offsetX, ...ring }: PosterRingSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0.3, 13], fov: 32, near: 0.1, far: 60 }}
      gl={{ antialias: !effects, powerPreference: 'high-performance', alpha: false }}
    >
      <color attach="background" args={[BG]} />
      <CameraRig />
      <group position={[offsetX, -0.15, 0]} rotation={[0.1, 0, -0.05]}>
        <BackGlow />
        <FloorGlow />
        <Ring {...ring} />
      </group>
      <Sparkles count={effects ? 160 : 70} scale={[18, 9, 12]} size={2.4} speed={0.25} opacity={0.6} color="#f2b544" />
      <Sparkles count={effects ? 60 : 25} scale={[14, 7, 8]} size={4} speed={0.15} opacity={0.25} color="#8c7dff" />
      {effects && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.82} luminanceSmoothing={0.25} />
          <Vignette offset={0.22} darkness={0.82} />
        </EffectComposer>
      )}
    </Canvas>
  )
}

/** Camera pushes in and rises with scroll, and drifts toward the pointer. */
function CameraRig() {
  useFrame(({ camera }, delta) => {
    const p = heroState.progress
    camera.position.x = damp(camera.position.x, heroState.pointerX * 0.9, 2.5, delta)
    camera.position.y = damp(camera.position.y, 0.3 + p * 1.8 + heroState.pointerY * 0.5, 2.5, delta)
    camera.position.z = damp(camera.position.z, 13 - p * 6.2, 4, delta)
    camera.lookAt(0, p * 0.4, 0)
  })
  return null
}

type RingProps = Pick<PosterRingSceneProps, 'posters' | 'ready' | 'still' | 'fontsReady' | 'onHover' | 'onSelect'>

function Ring({ posters, ...rest }: RingProps) {
  const group = useRef<THREE.Group>(null)
  const spin = useRef(0)
  const count = posters.length
  const radius = Math.max(2.8, (count * (POSTER_W + GAP)) / (2 * Math.PI))

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    heroState.spinVelocity *= Math.pow(0.05, dt) // drag inertia decays
    spin.current += dt * ((rest.still ? 0 : 0.07) + heroState.spinVelocity)
    if (group.current) group.current.rotation.y = spin.current + heroState.progress * Math.PI * 0.75
  })

  return (
    <group ref={group}>
      {posters.map((poster, i) => (
        <Poster key={`${poster.id}-${i}`} poster={poster} index={i} angle={(i / count) * Math.PI * 2} radius={radius} {...rest} />
      ))}
    </group>
  )
}

// ---------- Poster ----------

const posterVertex = /* glsl */ `
  uniform float uBend;
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z -= p.x * p.x * uBend;                       // slight curve, like a cinema screen
    vec4 world = modelMatrix * vec4(p, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vFacing = dot(n, normalize(cameraPosition - world.xyz));
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const posterFragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uHover;
  uniform float uOpacity;
  uniform vec2 uSize;
  varying vec2 vUv;
  varying float vFacing;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec2 p = (vUv - 0.5) * uSize;
    float d = roundedBox(p, uSize * 0.5, 0.07);
    float aa = fwidth(d);
    float alpha = 1.0 - smoothstep(-aa, aa, d);

    vec3 col = texture2D(uTex, uv).rgb;
    float lit = smoothstep(-0.1, 0.85, vFacing);    // posters turned away sink into darkness
    col *= mix(0.06, 1.0, lit);
    col *= 1.0 + uHover * 0.18;

    float rim = smoothstep(-0.05, 0.0, d) * uHover; // gold edge on hover, picked up by bloom
    col = mix(col, vec3(1.0, 0.76, 0.32) * 2.4, rim * 0.85);

    gl_FragColor = vec4(col, alpha * uOpacity * mix(0.4, 1.0, lit));
    #include <colorspace_fragment>
  }
`

type PosterProps = Omit<RingProps, 'posters'> & {
  poster: LandingPoster
  index: number
  angle: number
  radius: number
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

function Poster({ poster, index, angle, radius, ready, still, fontsReady, onHover, onSelect }: PosterProps) {
  const mesh = useRef<THREE.Mesh>(null)
  const hover = useRef(0)
  const hoverTarget = useRef(0)
  const introStart = useRef<number | null>(null)

  // R3F creates and disposes the material; we only touch its uniforms through the ref.
  const material = useRef<THREE.ShaderMaterial>(null)
  const [uniforms] = useState(() => ({
    uTex: { value: null as THREE.Texture | null },
    uHover: { value: 0 },
    uOpacity: { value: 0 },
    uBend: { value: 0.06 },
    uSize: { value: new THREE.Vector2(POSTER_W, POSTER_H) },
  }))

  // Generated art right away; swap in the real poster once it loads.
  useEffect(() => {
    const setTexture = (tex: THREE.Texture) => {
      if (material.current) material.current.uniforms.uTex.value = tex
    }
    const placeholder = new THREE.CanvasTexture(drawPosterCanvas(poster))
    placeholder.colorSpace = THREE.SRGBColorSpace
    placeholder.anisotropy = 4
    setTexture(placeholder)

    let remote: THREE.Texture | null = null
    let cancelled = false
    if (poster.posterUrl) {
      new THREE.TextureLoader().setCrossOrigin('anonymous').load(
        poster.posterUrl,
        (tex) => {
          if (cancelled) return tex.dispose()
          tex.colorSpace = THREE.SRGBColorSpace
          tex.anisotropy = 8
          remote = tex
          setTexture(tex)
        },
        undefined,
        () => {}, // keep the generated art if the image fails
      )
    }
    return () => {
      cancelled = true
      placeholder.dispose()
      remote?.dispose()
    }
  }, [poster, fontsReady])

  const nx = Math.sin(angle)
  const nz = Math.cos(angle)
  const baseY = Math.sin(angle * 2) * 0.22

  useFrame((state, delta) => {
    if (!mesh.current) return
    if (ready && introStart.current === null) introStart.current = state.clock.elapsedTime

    // Staggered fly-in: rise, grow and fade in.
    const t =
      still && ready
        ? 1
        : introStart.current === null
          ? 0
          : THREE.MathUtils.clamp((state.clock.elapsedTime - introStart.current - 0.1 - index * 0.055) / 1.3, 0, 1)
    const e = easeOutExpo(t)

    hover.current = damp(hover.current, hoverTarget.current, 8, delta)
    const push = hover.current * 0.35 + (1 - e) * 1.5
    mesh.current.position.set(nx * (radius + push), baseY - (1 - e) * 2.2, nz * (radius + push))
    mesh.current.scale.setScalar((0.75 + 0.25 * e) * (1 + hover.current * 0.07))
    if (material.current) {
      material.current.uniforms.uOpacity.value = e
      material.current.uniforms.uHover.value = hover.current
    }
  })

  const clickable = !!poster.href

  function over(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation()
    hoverTarget.current = 1
    if (clickable) document.body.style.cursor = 'pointer'
    onHover(poster)
  }
  function out() {
    hoverTarget.current = 0
    document.body.style.cursor = ''
    onHover(null)
  }
  useEffect(() => () => void (document.body.style.cursor = ''), [])

  return (
    <mesh
      ref={mesh}
      rotation={[0, angle, 0]}
      onPointerOver={over}
      onPointerOut={out}
      onClick={(e) => {
        e.stopPropagation()
        if (heroState.dragDistance > 6 || !clickable) return
        onSelect(poster)
      }}
    >
      <planeGeometry args={[POSTER_W, POSTER_H, 24, 1]} />
      <shaderMaterial
        ref={material}
        vertexShader={posterVertex}
        fragmentShader={posterFragment}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  )
}

// ---------- Light ----------

const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

function glowMaterial(color: string, strength: number, falloff: number) {
  return new THREE.ShaderMaterial({
    vertexShader: glowVertex,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float g = pow(max(1.0 - d, 0.0), ${falloff.toFixed(1)}) * ${strength.toFixed(2)};
        gl_FragColor = vec4(uColor * g, g);
        #include <colorspace_fragment>
      }
    `,
    uniforms: { uColor: { value: new THREE.Color(color) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  })
}

/** Projector light behind the ring: backlights the posters and feeds the bloom. */
function BackGlow() {
  const material = useMemo(() => glowMaterial('#f2b544', 0.55, 2.2), [])
  const ref = useRef<THREE.Mesh>(null)
  useEffect(() => () => material.dispose(), [material])
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 0.6) * 0.04)
  })
  return (
    <mesh ref={ref} position={[0, 0.4, -4]} material={material}>
      <planeGeometry args={[16, 16]} />
    </mesh>
  )
}

/** A soft pool of light on the "floor" under the ring. */
function FloorGlow() {
  const material = useMemo(() => glowMaterial('#8c7dff', 0.35, 2.6), [])
  useEffect(() => () => material.dispose(), [material])
  return (
    <mesh position={[0, -2.1, 0]} rotation={[-Math.PI / 2, 0, 0]} material={material}>
      <planeGeometry args={[20, 20]} />
    </mesh>
  )
}
