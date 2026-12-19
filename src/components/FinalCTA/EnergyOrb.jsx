import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { createHaloMaterial, createOrbMaterial } from '../../shaders/orbMaterial'
import { director, ZONE_B_Y } from '../../lib/choreography'
import { interaction } from '../../lib/scrollState'
import { damp, easeOutBack } from '../../lib/math'
import { useStore } from '../../lib/store'

/** The slowly rotating glowing sphere at the heart of the final CTA. */
export default function EnergyOrb() {
  const group = useRef()
  const orb = useRef()
  const halo = useRef()
  const camera = useThree((s) => s.camera)

  const orbMaterial = useMemo(() => createOrbMaterial(), [])
  const haloMaterial = useMemo(() => createHaloMaterial(), [])
  useEffect(
    () => () => {
      orbMaterial.dispose()
      haloMaterial.dispose()
    },
    [orbMaterial, haloMaterial],
  )

  const s = useRef({ hover: 0, t: 0 }).current

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const r = director.orb.reveal
    group.current.visible = r > 0.001
    if (!group.current.visible) return

    const reduced = useStore.getState().reducedMotion
    s.hover = damp(s.hover, interaction.ctaHover ? 1 : 0, 3, dt)
    s.t += dt * (1 + s.hover * 0.8) * (reduced ? 0.4 : 1)

    orbMaterial.uniforms.uTime.value = s.t
    orbMaterial.uniforms.uIntensity.value = (0.35 + 0.65 * r) * (1 + s.hover * 0.55)
    const scale = 1.02 * Math.max(easeOutBack(r, 1.2), 0.001) * (1 + Math.sin(s.t * 1.3) * 0.012)
    orb.current.scale.setScalar(scale)
    orb.current.rotation.y += dt * (0.14 + s.hover * 0.35) * (reduced ? 0.4 : 1)
    orb.current.rotation.x = 0.35

    halo.current.quaternion.copy(camera.quaternion)
    halo.current.scale.setScalar(4.9 * (0.6 + 0.4 * r) * (1 + s.hover * 0.12))
    haloMaterial.uniforms.uIntensity.value = r * (0.6 + s.hover * 0.5)
  })

  return (
    <group ref={group} position={[0, ZONE_B_Y, 0]} visible={false}>
      <mesh ref={halo} material={haloMaterial} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={orb} material={orbMaterial}>
        <icosahedronGeometry args={[1, 24]} />
      </mesh>
    </group>
  )
}
