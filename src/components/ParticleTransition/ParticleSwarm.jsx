import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { createLorenzTrajectory, createSwarmGeometry, createSwarmMaterial } from '../../shaders/swarmMaterial'
import { director, ZONE_B_Y } from '../../lib/choreography'
import { interaction, pointer, sceneRefs } from '../../lib/scrollState'
import { damp } from '../../lib/math'
import { useStore } from '../../lib/store'

const raycaster = new THREE.Raycaster()
const ndc = new THREE.Vector2()
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const hit = new THREE.Vector3()
const inv = new THREE.Matrix4()

/**
 * The sculpture breaks into thousands of glowing particles → they flow along a strange
 * attractor → and reassemble into the orb of the final CTA. Everything runs on the GPU;
 * this component only feeds progress, the cursor and the sculpture's live transform.
 */
export default function ParticleSwarm({ count, turbulence }) {
  const points = useRef()
  const camera = useThree((s) => s.camera)

  const trajectory = useMemo(() => createLorenzTrajectory(), [])
  const geometry = useMemo(() => createSwarmGeometry(count), [count])
  const material = useMemo(() => createSwarmMaterial({ trajectory, turbulence }), [trajectory, turbulence])

  useEffect(() => () => trajectory.texture.dispose(), [trajectory])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  const s = useRef({ strength: 0, spin: 0, ctaHover: 0 }).current

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    const sw = director.swarm
    const pts = points.current
    pts.visible = sw.visible
    if (!sw.visible) return

    const u = material.uniforms
    const reduced = useStore.getState().reducedMotion
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uRelease.value = sw.release
    u.uPattern.value = sw.pattern
    u.uAssemble.value = sw.assemble
    // denser, smaller points on small screens
    u.uSize.value = state.size.width < 700 ? 38 : 46

    s.ctaHover = damp(s.ctaHover, interaction.ctaHover ? 1 : 0, 3, dt)
    const motion = reduced ? 0.35 : 1
    u.uAttrSpin.value += dt * 0.1 * motion
    u.uOrbSpin.value += dt * (0.16 + s.ctaHover * 0.45) * motion

    // The particles are born exactly on the sculpture's current surface.
    const mesh = sceneRefs.sculptMesh
    if (mesh) {
      mesh.updateWorldMatrix(true, false)
      pts.updateWorldMatrix(true, false)
      inv.copy(pts.matrixWorld).invert()
      u.uSculptMatrix.value.multiplyMatrices(inv, mesh.matrixWorld)
    }

    // Cursor → world point on the particle plane (local to the swarm).
    ndc.set(pointer.x, pointer.y)
    raycaster.setFromCamera(ndc, camera)
    if (raycaster.ray.intersectPlane(plane, hit)) {
      hit.y -= ZONE_B_Y
      u.uMouse.value.lerp(hit, 1 - Math.exp(-10 * dt))
    }
    s.strength = damp(s.strength, pointer.active ? 1 : 0, 2.5, dt)
    u.uMouseStrength.value = s.strength * (reduced ? 0.4 : 1)
  })

  return (
    <points
      ref={points}
      position={[0, ZONE_B_Y, 0]}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      visible={false}
    />
  )
}
