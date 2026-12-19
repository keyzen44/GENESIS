import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { director } from '../../lib/choreography'
import { pointer } from '../../lib/scrollState'
import { clamp, damp, easeOutCubic } from '../../lib/math'
import { useStore } from '../../lib/store'

/*
  Floating geometric objects that drift through the About zone (world y ≈ −8 … −24).
  Mixed materials: polished chrome, obsidian, glowing wireframe edges and neon rings.
  They sit at different depths, so the camera's descent produces natural parallax.
*/

const DEFS = [
  { type: 'icosa', pos: [-4.3, -9.4, -1.8], s: 0.78, mat: 'chrome', spin: [0.21, 0.32] },
  { type: 'torus', pos: [4.4, -10.8, -3.2], s: 1.05, mat: 'wire', spin: [0.35, 0.12] },
  { type: 'ring', pos: [2.6, -8.6, -6], s: 1.5, mat: 'neonBlue', spin: [0.1, 0.25] },
  { type: 'octa', pos: [3.1, -13.6, 0.8], s: 0.5, mat: 'chrome', spin: [0.4, 0.3] },
  { type: 'knot', pos: [-3.9, -15.2, -3.6], s: 0.72, mat: 'obsidian', spin: [0.15, 0.22] },
  { type: 'dodeca', pos: [5.3, -16.6, -2.4], s: 0.82, mat: 'wireViolet', spin: [0.18, 0.27] },
  { type: 'box', pos: [-5.4, -12.2, -5.5], s: 0.9, mat: 'obsidian', spin: [0.25, 0.18] },
  { type: 'tetra', pos: [-2.3, -18.8, 1.2], s: 0.46, mat: 'chrome', spin: [0.5, 0.35] },
  { type: 'ring', pos: [-4.8, -20.4, -4], s: 1.25, mat: 'neonViolet', spin: [0.3, 0.1] },
  { type: 'capsule', pos: [3.6, -21.2, -1.2], s: 0.55, mat: 'chrome', spin: [0.2, 0.4] },
  { type: 'icosa', pos: [1.6, -23.4, -5.2], s: 1.1, mat: 'wire', spin: [0.12, 0.2] },
  { type: 'sphere', pos: [-1.8, -11.4, -8], s: 0.65, mat: 'obsidian', spin: [0.1, 0.1] },
  { type: 'torus', pos: [-3.2, -23.6, -2], s: 0.7, mat: 'chrome', spin: [0.3, 0.2] },
  { type: 'octa', pos: [5.8, -19.4, -6.5], s: 0.9, mat: 'wireViolet', spin: [0.16, 0.24] },
]

const LITE = new Set([0, 1, 3, 4, 5, 8, 9])

function makeGeometry(type) {
  switch (type) {
    case 'icosa':
      return new THREE.IcosahedronGeometry(1, 0)
    case 'torus':
      return new THREE.TorusGeometry(0.85, 0.3, 20, 64)
    case 'ring':
      return new THREE.TorusGeometry(1, 0.012, 8, 128)
    case 'octa':
      return new THREE.OctahedronGeometry(1, 0)
    case 'knot':
      return new THREE.TorusKnotGeometry(0.7, 0.22, 140, 18)
    case 'dodeca':
      return new THREE.DodecahedronGeometry(1, 0)
    case 'box':
      return new THREE.BoxGeometry(1.2, 1.2, 1.2)
    case 'tetra':
      return new THREE.TetrahedronGeometry(1, 0)
    case 'capsule':
      return new THREE.CapsuleGeometry(0.45, 1.1, 8, 24)
    case 'sphere':
    default:
      return new THREE.SphereGeometry(1, 40, 24)
  }
}

function makeMaterials() {
  const glow = (hex, k) => new THREE.Color(hex).multiplyScalar(k)
  return {
    chrome: new THREE.MeshStandardMaterial({ color: '#e6eaff', metalness: 1, roughness: 0.14, envMapIntensity: 1.3 }),
    obsidian: new THREE.MeshStandardMaterial({ color: '#10121f', metalness: 0.85, roughness: 0.22, envMapIntensity: 1.6 }),
    wire: new THREE.LineBasicMaterial({ color: glow('#6f8fff', 2.2), transparent: true, opacity: 0.85, toneMapped: false }),
    wireViolet: new THREE.LineBasicMaterial({ color: glow('#b07bff', 2.2), transparent: true, opacity: 0.85, toneMapped: false }),
    neonBlue: new THREE.MeshBasicMaterial({ color: glow('#5ee7ff', 3), toneMapped: false }),
    neonViolet: new THREE.MeshBasicMaterial({ color: glow('#a855f7', 3), toneMapped: false }),
  }
}

export default function FloatingShapes({ q }) {
  const root = useRef()
  const items = useRef([])

  const { shapes, materials, geometries } = useMemo(() => {
    const mats = makeMaterials()
    const geos = []
    const list = DEFS.map((def, i) => ({ ...def, i }))
      .filter((def) => q.shapes === 'full' || LITE.has(def.i))
      .map((def) => {
        const geo = makeGeometry(def.type)
        geos.push(geo)
        const wire = def.mat === 'wire' || def.mat === 'wireViolet'
        let edges = null
        if (wire) {
          edges = new THREE.EdgesGeometry(geo, 1)
          geos.push(edges)
        }
        return {
          ...def,
          geo,
          edges,
          wire,
          phase: Math.random() * Math.PI * 2,
          rot: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
        }
      })
    return { shapes: list, materials: mats, geometries: geos }
  }, [q.shapes])

  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose())
      Object.values(materials).forEach((m) => m.dispose())
    },
    [geometries, materials],
  )

  const state = useRef({ t: 0, px: 0, py: 0 }).current

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    const reveal = director.shapes.reveal
    root.current.visible = reveal > 0.001
    if (!root.current.visible) return
    const reduced = useStore.getState().reducedMotion
    const motion = reduced ? 0.25 : 1
    state.t += dt * motion
    state.px = damp(state.px, pointer.x, 2, dt)
    state.py = damp(state.py, pointer.y, 2, dt)
    const fit = director.zoneFit

    for (let k = 0; k < shapes.length; k++) {
      const def = shapes[k]
      const obj = items.current[k]
      if (!obj) continue
      const r = easeOutCubic(clamp(reveal * 1.35 - k * 0.025))
      const depth = 1 + def.pos[2] * -0.08 // nearer objects react more to the cursor
      obj.position.set(
        def.pos[0] * fit + state.px * 0.35 / depth,
        def.pos[1] + Math.sin(state.t * 0.6 + def.phase) * 0.22 + state.py * 0.22 / depth,
        def.pos[2],
      )
      obj.rotation.set(def.rot[0] + state.t * def.spin[0], def.rot[1] + state.t * def.spin[1], 0)
      obj.scale.setScalar(Math.max(def.s * r, 0.0001))
    }
    materials.wire.opacity = 0.85 * reveal
    materials.wireViolet.opacity = 0.85 * reveal
  })

  return (
    <group ref={root}>
      {shapes.map((def, k) =>
        def.wire ? (
          <lineSegments key={def.i} ref={(el) => (items.current[k] = el)} geometry={def.edges} material={materials[def.mat]} />
        ) : (
          <mesh key={def.i} ref={(el) => (items.current[k] = el)} geometry={def.geo} material={materials[def.mat]} />
        ),
      )}
    </group>
  )
}
