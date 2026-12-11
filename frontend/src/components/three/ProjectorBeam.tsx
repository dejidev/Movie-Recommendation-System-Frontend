import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

// A volumetric-looking cone of projector light with an old-projector flicker.

const beamVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vRim;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vRim = abs(dot(n, normalize(cameraPosition - world.xyz)));
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const beamFragment = /* glsl */ `
  uniform float uFlicker;
  uniform float uIntensity;
  varying vec2 vUv;
  varying float vRim;
  void main() {
    // Brightest at the lens (top of the cone), fading toward the screen and at the silhouette.
    float g = pow(vUv.y, 1.6) * pow(vRim, 1.8) * 0.22 * uFlicker * uIntensity;
    gl_FragColor = vec4(vec3(1.0, 0.82, 0.5) * g, g);
    #include <colorspace_fragment>
  }
`

type ProjectorBeamProps = {
  from: [number, number, number]
  to: [number, number, number]
  /** Radius of the cone where it reaches `to`. */
  spread?: number
  intensity?: number
}

export function ProjectorBeam({ from, to, spread = 2.6, intensity = 1 }: ProjectorBeamProps) {
  const material = useRef<THREE.ShaderMaterial>(null)
  const [uniforms] = useState(() => ({ uFlicker: { value: 1 }, uIntensity: { value: intensity } }))

  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = a.clone().sub(b)
    return {
      length: dir.length(),
      position: a.clone().add(b).multiplyScalar(0.5),
      // Cone points along +Y (apex up); turn it so the apex sits at the lens.
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    }
  }, [from, to])

  useFrame(({ clock }) => {
    if (!material.current) return
    const t = clock.elapsedTime
    // Old-projector flicker: two fast waves plus the occasional dip.
    const dip = Math.sin(t * 1.7) > 0.97 ? 0.55 : 1
    material.current.uniforms.uFlicker.value = (0.86 + Math.sin(t * 23) * 0.06 + Math.sin(t * 7.3) * 0.08) * dip
  })

  return (
    <mesh position={position} quaternion={quaternion}>
      <coneGeometry args={[spread, length, 48, 1, true]} />
      <shaderMaterial
        ref={material}
        vertexShader={beamVertex}
        fragmentShader={beamFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}
