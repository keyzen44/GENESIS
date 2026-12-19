import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { director, updateDirector } from '../../lib/choreography'
import { pointer, readProgress, scroll } from '../../lib/scrollState'
import { useStore } from '../../lib/store'
import { damp, dampVec3 } from '../../lib/math'

const goal = new THREE.Vector3()
const goalTarget = new THREE.Vector3()
const right = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)

/**
 * Runs first every frame (priority -3): resolves the scroll choreography, then eases the
 * camera toward it with mouse parallax, cinematic roll and FOV breathing.
 */
export default function CameraRig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const state = useRef({
    pos: new THREE.Vector3(0, 0, 6.2),
    target: new THREE.Vector3(),
    roll: 0,
    fov: 35,
    px: 0,
    py: 0,
  }).current

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    updateDirector(readProgress(), size.width / Math.max(size.height, 1))

    const snapping = scroll.snapFrames > 0
    if (snapping) scroll.snapFrames -= 1
    director.snapping = snapping

    const reduced = useStore.getState().reducedMotion
    const parallax = reduced ? 0.15 : 1
    state.px = damp(state.px, pointer.x, 2.2, dt)
    state.py = damp(state.py, pointer.y, 2.2, dt)

    goal.copy(director.camPos)
    goalTarget.copy(director.camTarget)
    // camera-space framing offset: slide camera + target along the view's right axis
    if (director.frameX !== 0) {
      right.subVectors(goalTarget, goal).cross(UP).normalize()
      goal.addScaledVector(right, -director.frameX)
      goalTarget.addScaledVector(right, -director.frameX)
    }
    goal.x += state.px * 0.32 * parallax
    goal.y += state.py * 0.2 * parallax

    if (snapping) {
      state.pos.copy(goal)
      state.target.copy(goalTarget)
      state.roll = director.camRoll
      state.fov = director.camFov
    } else {
      dampVec3(state.pos, goal, 3.6, dt)
      dampVec3(state.target, goalTarget, 4.2, dt)
      state.roll = damp(state.roll, director.camRoll, 3, dt)
      state.fov = damp(state.fov, director.camFov, 3, dt)
    }

    camera.position.copy(state.pos)
    camera.up.set(Math.sin(state.roll), Math.cos(state.roll), 0)
    camera.lookAt(state.target)
    if (Math.abs(camera.fov - state.fov) > 0.01) {
      camera.fov = state.fov
      camera.updateProjectionMatrix()
    }
  }, -3)

  return null
}
