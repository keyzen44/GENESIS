import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Bloom, ChromaticAberration, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { director } from '../../lib/choreography'
import { interaction, scroll } from '../../lib/scrollState'
import { damp } from '../../lib/math'
import { useStore } from '../../lib/store'

/**
 * Cinematic post stack (medium/high tiers only): HDR bloom on chrome highlights & particles,
 * scroll/warp-driven chromatic aberration, vignette and filmic tone mapping.
 * Film grain is a CSS layer so it also textures the DOM.
 */
export default function Effects({ q }) {
  const bloom = useRef()
  const offset = useMemo(() => new THREE.Vector2(0.0004, 0.0003), [])
  const s = useRef({ ca: 0.0004, bloom: 0.7 }).current

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const reduced = useStore.getState().reducedMotion
    const velocity = Math.min(Math.abs(scroll.velocity) * 0.00005, 0.0014)
    const target = reduced ? 0.0003 : 0.00032 + director.warp * 0.0042 + velocity
    s.ca = damp(s.ca, target, 6, dt)
    offset.set(s.ca, s.ca * 0.55)

    s.bloom = damp(s.bloom, 0.68 + director.bloomBoost + interaction.sculptHover * 0.2, 4, dt)
    if (bloom.current) bloom.current.intensity = s.bloom
  })

  return (
    <EffectComposer multisampling={q.msaa} enableNormalPass={false} stencilBuffer={false}>
      <Bloom ref={bloom} mipmapBlur intensity={0.7} luminanceThreshold={0.82} luminanceSmoothing={0.3} radius={0.62} levels={6} />
      <ChromaticAberration offset={offset} radialModulation modulationOffset={0.28} />
      <Vignette offset={0.24} darkness={0.72} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
