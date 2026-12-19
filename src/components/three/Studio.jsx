import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { interaction } from '../../lib/scrollState'

/**
 * Cinematic studio lighting. Chrome is a mirror, so the environment *is* the look:
 * a near-black void (deep shadows), a broad soft white key (soft reflections), crisp white
 * strips (liquid highlight streaks), an electric-blue panel on the left and a purple rim
 * panel behind-right that only catch the silhouette. Point lights add live specular glints
 * that intensify on hover.
 */
export default function Studio({ q }) {
  const blue = useRef()
  const purple = useRef()
  const key = useRef()

  useFrame(() => {
    const h = interaction.sculptHover
    if (blue.current) blue.current.intensity = 7 + h * 26
    if (purple.current) purple.current.intensity = 9 + h * 30
    if (key.current) key.current.intensity = 0.6 + h * 0.9
  })

  return (
    <>
      <Environment resolution={q.envRes} frames={1} background={false}>
        <color attach="background" args={['#010103']} />
        {/* broad soft white key overhead */}
        <Lightformer form="rect" intensity={1.5} color="#ffffff" scale={[9, 2.6]} position={[0, 5.5, 1.5]} rotation={[Math.PI / 2, 0, 0]} />
        {/* crisp white streaks — the liquid highlights */}
        <Lightformer form="rect" intensity={3.2} color="#ffffff" scale={[0.3, 7]} position={[-2.6, 0.6, 6]} rotation={[0, Math.PI / 7, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#f1f4ff" scale={[0.22, 6]} position={[3.4, 0.8, 5]} rotation={[0, -Math.PI / 4, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#dfe6ff" scale={[7, 0.16]} position={[0, -3.2, 5]} rotation={[-Math.PI / 3, 0, 0]} />
        {/* electric blue — left */}
        <Lightformer form="rect" intensity={4.2} color="#1f5bff" scale={[1.2, 8]} position={[-6.5, 0.4, -0.6]} rotation={[0, Math.PI / 2, 0]} />
        {/* purple rim — behind right */}
        <Lightformer form="rect" intensity={5.2} color="#8b3dff" scale={[1.3, 8]} position={[5.8, -0.2, -3.8]} rotation={[0, -Math.PI / 3, 0]} />
        {/* dim cool fill behind the camera — lifts front faces into silver mid-tones */}
        <Lightformer form="rect" intensity={0.32} color="#aab4d6" scale={[18, 9]} position={[0, 0.5, 9]} rotation={[0, Math.PI, 0]} />
        {/* horizon band — the classic chrome horizon line */}
        <Lightformer form="rect" intensity={0.7} color="#c7cff0" scale={[26, 0.45]} position={[0, -0.8, -8]} />
        <Lightformer form="rect" intensity={0.35} color="#7d8bd6" scale={[26, 2.4]} position={[0, -2.2, -8]} />
        {/* cyan accent ring far behind */}
        <Lightformer form="ring" intensity={2.2} color="#5ee7ff" scale={1.4} position={[-1.5, 3, -7]} />
      </Environment>

      <ambientLight intensity={0.04} />
      <directionalLight ref={key} position={[3, 5, 4]} intensity={0.6} color="#ffffff" />
      <pointLight ref={blue} position={[-4.5, 1.2, 3]} color="#2f6bff" intensity={7} distance={20} decay={2} />
      <pointLight ref={purple} position={[4.5, -1.2, -2.5]} color="#a855f7" intensity={9} distance={20} decay={2} />
    </>
  )
}
