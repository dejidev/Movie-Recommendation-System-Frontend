import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { ProjectorBeam } from './ProjectorBeam'

// "Lost reel" for the 404 / 403 pages: a metal film reel slowly turning while its film
// unspools and drifts through a flickering projector beam. Loaded lazily.

const BG = '#07070a'
const damp = THREE.MathUtils.damp

export type FilmReelSceneProps = {
  active: boolean
  effects: boolean
  /** Horizontal position of the reel, so it sits beside the page text. */
  offsetX: number
}

export default function FilmReelScene({ active, effects, offsetX }: FilmReelSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 10], fov: 35 }}
      gl={{ antialias: !effects, powerPreference: 'high-performance', alpha: false }}
    >
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 6, 6]} intensity={2.2} color="#ffe2b0" />
      <pointLight position={[offsetX + 2.5, -1, 3]} intensity={18} distance={12} color="#f2b544" />
      <pointLight position={[offsetX - 1, 2, -3]} intensity={14} distance={10} color="#8c7dff" />

      <CameraRig />
      <group position={[offsetX, 0.9, 0]}>
        <Reel />
        <FilmStrip />
      </group>
      <ProjectorBeam from={[offsetX - 7, 6.5, -2]} to={[offsetX + 0.4, 0.4, 0]} />
      <Sparkles count={effects ? 120 : 50} scale={[12, 8, 6]} position={[offsetX - 2, 2, -1]} size={2.2} speed={0.2} opacity={0.5} color="#f2b544" />
      {effects && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.7} luminanceSmoothing={0.3} />
          <Vignette offset={0.2} darkness={0.85} />
        </EffectComposer>
      )}
    </Canvas>
  )
}

function CameraRig() {
  useFrame(({ camera, pointer }, delta) => {
    camera.position.x = damp(camera.position.x, pointer.x * 0.8, 2, delta)
    camera.position.y = damp(camera.position.y, pointer.y * 0.5, 2, delta)
    camera.lookAt(0, 0, 0)
  })
  return null
}

// ---------- Reel ----------

/** A reel flange: a disc with five cut-outs and a spindle hole, extruded. */
function flangeGeometry() {
  const shape = new THREE.Shape()
  shape.absarc(0, 0, 1.7, 0, Math.PI * 2, false)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    const hole = new THREE.Path()
    hole.absarc(Math.cos(a) * 1.02, Math.sin(a) * 1.02, 0.38, 0, Math.PI * 2, true)
    shape.holes.push(hole)
  }
  const spindle = new THREE.Path()
  spindle.absarc(0, 0, 0.12, 0, Math.PI * 2, true)
  shape.holes.push(spindle)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 48,
  })
  geo.center()
  return geo
}

function Reel() {
  const group = useRef<THREE.Group>(null)
  const flange = useMemo(() => flangeGeometry(), [])
  useEffect(() => () => flange.dispose(), [flange])

  useFrame(({ clock }, delta) => {
    if (!group.current) return
    group.current.rotation.z -= delta * 0.35
    group.current.rotation.y = -0.55 + Math.sin(clock.elapsedTime * 0.3) * 0.08
    group.current.rotation.x = 0.18
  })

  return (
    <group ref={group}>
      {[0.2, -0.2].map((z) => (
        <mesh key={z} geometry={flange} position={[0, 0, z]}>
          <meshStandardMaterial color="#cfc8bc" metalness={0.75} roughness={0.32} />
        </mesh>
      ))}
      {/* Wound film */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.18, 1.18, 0.34, 64]} />
        <meshStandardMaterial color="#2b1b10" metalness={0.1} roughness={0.55} />
      </mesh>
      {/* Hub */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.46, 32]} />
        <meshStandardMaterial color="#9a9286" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  )
}

// ---------- Unspooling film ----------

const stripVertex = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vFacing;
  varying float vS;

  const float LEN = 9.0;
  const float WIDTH = 0.42;

  // Path of the strip's centre line, from the reel (s = 0) to its loose end (s = 1).
  vec3 path(float s, float t) {
    return vec3(
      -0.9 - s * LEN * 0.62 + sin(s * 3.2 + t * 0.7) * 0.45 * s,
      -1.05 - s * 3.4 + sin(s * 6.0 - t * 1.3) * 0.38 * s,
      sin(s * 4.2 + t * 0.9) * 1.1 * s
    );
  }

  vec3 rotateAround(vec3 v, vec3 axis, float a) {
    return v * cos(a) + cross(axis, v) * sin(a) + axis * dot(axis, v) * (1.0 - cos(a));
  }

  void main() {
    vUv = uv;
    float s = uv.y;
    vS = s;
    vec3 c = path(s, uTime);
    vec3 tangent = normalize(path(s + 0.002, uTime) - c);
    vec3 side = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));
    side = rotateAround(side, tangent, s * 3.6 + sin(uTime * 0.5) * 0.7); // the strip twists as it falls
    vec3 n = normalize(cross(side, tangent));
    vec3 p = c + side * (uv.x - 0.5) * WIDTH;

    vec4 world = modelMatrix * vec4(p, 1.0);
    vFacing = dot(normalize(mat3(modelMatrix) * n), normalize(cameraPosition - world.xyz));
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const stripFragment = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vFacing;
  varying float vS;

  const float FRAMES = 14.0;

  void main() {
    float u = vUv.x;
    float v = vUv.y * FRAMES - uTime * 0.35;   // film creeps along
    float cell = floor(v);
    float fv = fract(v);

    // Sprocket holes down both edges.
    float edge = step(u, 0.13) + step(0.87, u);
    float holeU = step(0.035, u) * step(u, 0.095) + step(0.905, u) * step(u, 0.965);
    float holeV = step(0.28, fract(v * 4.0)) * step(fract(v * 4.0), 0.72);
    if (holeU * holeV > 0.5) discard;

    vec3 base = vec3(0.09, 0.05, 0.025);
    vec3 col = base;

    // Frames: softly lit, as if a projector shines through them.
    float inFrame = (1.0 - edge) * step(0.07, fv) * step(fv, 0.93);
    vec2 f = vec2((u - 0.13) / 0.74, fv);
    float img = 0.5 + 0.5 * sin(f.x * 5.0 + cell * 1.7) * cos(f.y * 4.0 + cell * 2.3);
    img *= smoothstep(0.0, 0.25, f.y) * smoothstep(1.0, 0.75, f.y);
    vec3 frame = mix(vec3(0.28, 0.15, 0.06), vec3(1.15, 0.82, 0.45), img);
    col = mix(col, frame, inFrame);

    float lit = mix(0.35, 1.0, abs(vFacing));
    col *= lit;

    float alpha = smoothstep(1.0, 0.82, vS) * 0.96;    // the loose end fades away
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`

function FilmStrip() {
  const material = useRef<THREE.ShaderMaterial>(null)
  const [uniforms] = useState(() => ({ uTime: { value: 0 } }))
  useFrame(({ clock }) => {
    if (material.current) material.current.uniforms.uTime.value = clock.elapsedTime
  })
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[1, 1, 2, 360]} />
      <shaderMaterial
        ref={material}
        vertexShader={stripVertex}
        fragmentShader={stripFragment}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}
