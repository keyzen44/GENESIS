import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createLiquidMaterial, sculptUniforms } from '../../shaders/liquidMaterial'
import { director } from '../../lib/choreography'
import { interaction, pointer, scroll, sceneRefs } from '../../lib/scrollState'
import { useStore } from '../../lib/store'
import { clamp, damp, dampVec3, smoothstep } from '../../lib/math'

const UI_SELECTOR = 'a, button, input, textarea, select, label, [role="button"], [data-ui]'
const isUITarget = (el) => !!el?.closest?.(UI_SELECTOR)

const raycaster = new THREE.Raycaster()
const ndc = new THREE.Vector2()
const closest = new THREE.Vector3()
const toCursor = new THREE.Vector3()
const invQuat = new THREE.Quaternion()
const tmpEuler = new THREE.Euler()
const targetPos = new THREE.Vector3()
const rand = (a, b) => a + Math.random() * (b - a)

/**
 * The hero: a liquid-chrome sculpture.
 *  · continuously rotates and morphs (domain-warped noise flowing over time)
 *  · leans toward the mouse, the surface reaches for the cursor
 *  · hover brightens the studio lights and rim, click sends a ripple + morphs into a new form
 *  · drag gives controlled rotation with inertia (horizontal free, vertical clamped)
 *  · the scroll director drives position, scale, spin, transformation and dissolve
 */
export default function LiquidSculpture({ q }) {
  const group = useRef()
  const spinner = useRef()
  const mesh = useRef()
  const proxy = useRef()
  const camera = useThree((s) => s.camera)

  const geometry = useMemo(() => {
    let g = new THREE.IcosahedronGeometry(1, q.sculptDetail)
    g.deleteAttribute('normal')
    g.deleteAttribute('uv')
    g = mergeVertices(g) // indexed → every vertex is displaced once, not six times
    g.computeVertexNormals()
    return g
  }, [q.sculptDetail])

  const material = useMemo(
    () => createLiquidMaterial({ physical: q.physical, iridescence: q.iridescence }),
    [q.physical, q.iridescence],
  )

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])

  const s = useRef({
    hovered: false,
    hover: 0,
    cursorHover: false,
    zoneB: false,
    auto: 0,
    mouseRx: 0,
    mouseRy: 0,
    spin: 0,
    tilt: 0,
    morph: 0,
    dragX: 0,
    dragY: 0,
    dragTX: 0,
    dragTY: 0,
    vel: 0,
    accX: 0,
    accY: 0,
    dragging: false,
    downX: 0,
    downY: 0,
    downT: 0,
    moved: 0,
    lastX: 0,
    lastY: 0,
    force: 0,
    scale: 1,
    fx: { distort: 0, pop: 0 },
    morphTick: 0,
    initialised: false,
  }).current

  // ── click → morph ────────────────────────────────────────────────
  const morph = (dir) => {
    const u = sculptUniforms
    if (dir) u.uPulseDir.value.copy(dir)
    else u.uPulseDir.value.set(rand(-1, 1), rand(-0.5, 1), 1).normalize()
    gsap.killTweensOf([u.uPulse, u.uPulseAmp, u.uSeed.value, s.fx])
    u.uPulse.value = 0
    gsap.to(u.uPulse, { value: 1, duration: 2, ease: 'power2.out' })
    gsap.fromTo(u.uPulseAmp, { value: 0.13 }, { value: 0, duration: 2, ease: 'power2.out' })
    const seed = u.uSeed.value
    gsap.to(seed, {
      x: seed.x + rand(-1.8, 1.8),
      y: seed.y + rand(-1.8, 1.8),
      z: seed.z + rand(-1.8, 1.8),
      duration: 2.4,
      ease: 'power3.inOut',
    })
    gsap.fromTo(s.fx, { distort: 0.2 }, { distort: 0, duration: 2.6, ease: 'power3.out' })
    gsap.fromTo(s.fx, { pop: 0.065 }, { pop: 0, duration: 1.8, ease: 'elastic.out(1, 0.4)' })
  }

  // External morph requests (accessible button in the hero).
  useEffect(() => {
    s.morphTick = interaction.morphRequests
  }, [s])

  // ── drag (window listeners so the gesture survives leaving the object) ──
  useEffect(() => {
    const onMove = (e) => {
      if (!s.dragging) return
      const dx = e.clientX - s.lastX
      const dy = e.clientY - s.lastY
      s.lastX = e.clientX
      s.lastY = e.clientY
      s.accX += dx
      s.accY += dy
      s.moved += Math.abs(dx) + Math.abs(dy)
      if (s.moved > 6) useStore.getState().setCursor('drag', 'Drag')
    }
    const onUp = (e) => {
      if (!s.dragging) return
      s.dragging = false
      const quick = performance.now() - s.downT < 450
      if (e.type === 'pointerup' && s.moved < 6 && quick) morph(s.pendingDir)
      document.documentElement.classList.remove('is-dragging')
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onPointerDown = (e) => {
    if (!director.sculpt.interactive || isUITarget(e.nativeEvent.target)) return
    if (e.nativeEvent.button !== undefined && e.nativeEvent.button !== 0) return
    s.dragging = true
    s.downX = s.lastX = e.nativeEvent.clientX
    s.downY = s.lastY = e.nativeEvent.clientY
    s.downT = performance.now()
    s.moved = 0
    s.vel = 0
    s.pendingDir = spinner.current.worldToLocal(e.point.clone()).normalize()
    document.documentElement.classList.add('is-dragging')
  }

  useEffect(() => {
    sceneRefs.sculptMesh = mesh.current
    return () => {
      if (sceneRefs.sculptMesh === mesh.current) sceneRefs.sculptMesh = null
      gsap.killTweensOf([sculptUniforms.uPulse, sculptUniforms.uPulseAmp, sculptUniforms.uSeed.value, s.fx])
      useStore.getState().setCursor('default')
      interaction.sculptHover = 0
    }
  }, [s])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    const d = director.sculpt
    const u = sculptUniforms
    const local = material.userData.uniforms
    const reduced = useStore.getState().reducedMotion
    const snap = director.snapping || !s.initialised
    const motion = reduced ? 0.3 : 1

    if (interaction.morphRequests !== s.morphTick) {
      s.morphTick = interaction.morphRequests
      if (d.interactive) morph()
    }

    // ── hover ──
    const hoverTarget = s.hovered && d.interactive && !pointer.overUI && pointer.active ? 1 : 0
    s.hover = damp(s.hover, s.dragging ? 1 : hoverTarget, 4.5, dt)
    interaction.sculptHover = s.hover
    const wantsCursor = (hoverTarget > 0 || s.dragging) && d.interactive
    if (wantsCursor !== s.cursorHover) {
      s.cursorHover = wantsCursor
      useStore.getState().setCursor(wantsCursor ? 'drag' : 'default', wantsCursor ? 'Drag' : '')
    }

    // ── time & flow ──
    const vel = Math.min(Math.abs(scroll.velocity) * 0.012, 1)
    u.uTime.value += dt
    u.uFlow.value += dt * (0.26 + s.hover * 0.22 + d.churn * 1.8 + vel * 0.6) * motion

    // ── morph / distortion ──
    s.morph = snap ? d.morph : damp(s.morph, d.morph, 3.2, dt)
    u.uMorph.value = s.morph
    u.uDistort.value = 0.34 + s.hover * 0.05 + s.fx.distort + d.churn * 0.5 + vel * 0.07
    local.uDissolve.value = d.dissolve
    local.uRimIntensity.value = 0.28 + s.hover * 0.7
    material.envMapIntensity = 1.1 + s.hover * 0.5

    // ── transform: position & scale ──
    const zoneB = d.pos.y < -20
    const zoneChanged = zoneB !== s.zoneB
    s.zoneB = zoneB
    targetPos.copy(d.pos)
    targetPos.y += Math.sin(u.uTime.value * 0.55) * 0.07 * motion
    if (snap || zoneChanged) group.current.position.copy(targetPos)
    else dampVec3(group.current.position, targetPos, 3.4, dt)
    const scaleTarget = d.scale * (1 + s.fx.pop)
    s.scale = snap || zoneChanged ? scaleTarget : damp(s.scale, scaleTarget, 4, dt)
    group.current.scale.setScalar(s.scale)
    group.current.visible = d.visible

    // ── rotation: auto + scroll + mouse + drag ──
    s.auto += dt * (0.12 + s.hover * 0.05) * motion
    s.spin = snap ? d.spin : damp(s.spin, d.spin, 3, dt)
    s.tilt = snap ? d.tilt : damp(s.tilt, d.tilt, 3, dt)
    const mx = pointer.active ? pointer.x : 0
    const my = pointer.active ? pointer.y : 0
    s.mouseRx = damp(s.mouseRx, -my * 0.24, 2.4, dt)
    s.mouseRy = damp(s.mouseRy, mx * 0.38, 2.4, dt)

    if (s.dragging) {
      const k = 0.0062
      s.dragTY += s.accX * k
      s.dragTX = clamp(s.dragTX + s.accY * k * 0.7, -0.85, 0.85)
      s.vel = damp(s.vel, (s.accX * k) / Math.max(dt, 1e-3), 12, dt)
      s.accX = 0
      s.accY = 0
    } else {
      s.dragTY += s.vel * dt // inertia
      s.vel *= Math.exp(-2.6 * dt)
      s.dragTX = damp(s.dragTX, 0, 0.9, dt) // vertical tilt gently settles back
      s.accX = 0
      s.accY = 0
    }
    s.dragX = damp(s.dragX, s.dragTX, 9, dt)
    s.dragY = damp(s.dragY, s.dragTY, 9, dt)

    tmpEuler.set(
      s.tilt + s.mouseRx + s.dragX + Math.sin(u.uTime.value * 0.21) * 0.08 * motion,
      s.auto + s.spin + s.mouseRy + s.dragY,
      Math.sin(u.uTime.value * 0.17) * 0.06 * motion,
    )
    spinner.current.quaternion.setFromEuler(tmpEuler)

    // ── the surface reaches for the cursor ──
    if (group.current.visible) {
      ndc.set(pointer.x, pointer.y)
      raycaster.setFromCamera(ndc, camera)
      raycaster.ray.closestPointToPoint(group.current.position, closest)
      toCursor.copy(closest).sub(group.current.position)
      const dist = toCursor.length() / Math.max(s.scale, 0.01)
      toCursor.normalize()
      invQuat.copy(spinner.current.quaternion).invert()
      toCursor.applyQuaternion(invQuat)
      u.uMouseDir.value.lerp(toCursor, 1 - Math.exp(-6 * dt)).normalize()
      const forceTarget = pointer.active && d.interactive ? (1 - smoothstep(0.85, 2.6, dist)) * (0.75 + s.hover * 0.6) : 0
      s.force = damp(s.force, forceTarget, 3.2, dt)
      u.uMouseForce.value = s.force * motion
    }

    // proxy follows the transformation's elongation
    proxy.current.scale.set(1.12, 1.12 + s.morph * 0.36, 1.12)
    s.initialised = true
  }, -2)

  return (
    <group ref={group}>
      <group ref={spinner}>
        <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} />
        {/* invisible low-poly hit target — raycasts ignore `visible`, so it costs no draw call */}
        <mesh
          ref={proxy}
          visible={false}
          onPointerOver={() => {
            s.hovered = true
          }}
          onPointerOut={() => {
            s.hovered = false
          }}
          onPointerDown={onPointerDown}
        >
          <icosahedronGeometry args={[1, 3]} />
          <meshBasicMaterial />
        </mesh>
      </group>
    </group>
  )
}
