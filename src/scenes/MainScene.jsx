import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import CameraRig from '../components/three/CameraRig'
import Studio from '../components/three/Studio'
import Atmosphere from '../components/three/Atmosphere'
import Effects from '../components/three/Effects'
import LiquidSculpture from '../components/LiquidSculpture/LiquidSculpture'
import FloatingShapes from '../components/About/FloatingShapes'
import ParticleSwarm from '../components/ParticleTransition/ParticleSwarm'
import EnergyOrb from '../components/FinalCTA/EnergyOrb'
import { QUALITY } from '../lib/quality'
import { selectTier, useStore } from '../lib/store'

/**
 * Compiles every shader program up-front (hidden objects included, so scrolling into a new
 * zone never hitches), then reports readiness to the preloader after a few real frames.
 */
function SceneBoot() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const state = useRef({ compiled: false, frames: 0, done: false })

  useEffect(() => {
    let alive = true
    const hidden = []
    scene.traverse((o) => {
      if (!o.visible) {
        hidden.push(o)
        o.visible = true
      }
    })
    let job
    try {
      job = gl.compileAsync(scene, camera)
    } catch {
      job = Promise.resolve()
    }
    hidden.forEach((o) => (o.visible = false))
    Promise.race([job, new Promise((r) => setTimeout(r, 6000))])
      .catch(() => {})
      .finally(() => {
        if (alive) state.current.compiled = true
      })
    return () => {
      alive = false
    }
  }, [gl, scene, camera])

  useFrame(() => {
    const st = state.current
    if (st.done || !st.compiled) return
    st.frames += 1
    if (st.frames >= 3) {
      st.done = true
      useStore.getState().setSceneReady()
    }
  })
  return null
}

/** Steps the quality tier down if the device can't hold the frame rate (auto mode only). */
function PerformanceGuard() {
  const introDone = useStore((s) => s.introDone)
  const degradeTier = useStore((s) => s.degradeTier)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!introDone) return
    const id = setTimeout(() => setArmed(true), 2500)
    return () => clearTimeout(id)
  }, [introDone])

  if (!armed) return null
  return (
    <PerformanceMonitor
      bounds={(refresh) => (refresh > 90 ? [50, 90] : [30, 60])}
      flipflops={3}
      onDecline={() => degradeTier()}
    />
  )
}

export default function MainScene({ eventSource }) {
  const tier = useStore(selectTier)
  const projectOpen = useStore((s) => !!s.activeProject)
  const q = QUALITY[tier] ?? QUALITY.low
  const [initial] = useState(q)

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh w-full" aria-hidden="true">
      <Canvas
        eventSource={eventSource}
        eventPrefix="client"
        dpr={[1, q.dpr]}
        frameloop={projectOpen ? 'demand' : 'always'}
        gl={{ antialias: !initial.post, alpha: false, stencil: false, powerPreference: 'high-performance' }}
        camera={{ fov: 35, near: 0.1, far: 140, position: [0, 0, 6.2] }}
      >
        <color attach="background" args={['#030305']} />
        <fog attach="fog" args={['#030305', 16, 48]} />
        <CameraRig />
        <Studio q={q} />
        <Atmosphere count={q.dust} />
        <LiquidSculpture q={q} />
        <FloatingShapes q={q} />
        <ParticleSwarm count={q.particles} turbulence={q.turbulence} />
        <EnergyOrb />
        <SceneBoot />
        <PerformanceGuard />
        {q.post && <Effects q={q} />}
      </Canvas>
    </div>
  )
}
