import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { createAtmosphereMaterial } from '../../shaders/atmosphereMaterial'
import { ZONE_B_Y } from '../../lib/choreography'
import { pointer } from '../../lib/scrollState'
import { damp } from '../../lib/math'
import { useStore } from '../../lib/store'

/** Drifting dust motes filling the whole vertical world — denser around the hero. */
export default function Atmosphere({ count }) {
  const ref = useRef()

  const geometry = useMemo(() => {
    const position = new Float32Array(count * 3)
    const data = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      const hero = i < count * 0.42
      position[i * 3] = (Math.random() - 0.5) * (hero ? 22 : 30)
      position[i * 3 + 1] = hero ? -7 + Math.random() * 14 : ZONE_B_Y - 9 + Math.random() * (Math.abs(ZONE_B_Y) + 17)
      position[i * 3 + 2] = -14 + Math.random() * 20
      data[i * 4] = Math.random()
      data[i * 4 + 1] = Math.random()
      data[i * 4 + 2] = Math.random()
      data[i * 4 + 3] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(position, 3))
    g.setAttribute('aData', new THREE.BufferAttribute(data, 4))
    return g
  }, [count])

  const material = useMemo(() => createAtmosphereMaterial(), [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    const reduced = useStore.getState().reducedMotion
    material.uniforms.uTime.value += dt * (reduced ? 0.25 : 1)
    material.uniforms.uPixelRatio.value = state.gl.getPixelRatio()
    // the whole field sways subtly against the cursor → depth parallax
    const g = ref.current
    g.position.x = damp(g.position.x, -pointer.x * 0.25, 1.5, dt)
    g.rotation.y += dt * 0.004
  })

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />
}
