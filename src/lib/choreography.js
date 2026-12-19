import * as THREE from 'three'
import { bell, clamp, easeInOutCubic as eio, easeInOutSine, lerp, seg } from './math'

/*
  The world is laid out vertically. The camera descends through it as the page scrolls:

    y =   0   ZONE A  — liquid sculpture (hero + 5-stage experience)
    y =  -8 … -22     — about: floating geometric objects
    y = -22 … -36     — projects: atmospheric descent
    y = -42   ZONE B  — particle metamorphosis + glowing orb (final CTA)

  `updateDirector` is a pure function of section progress → it writes target values
  which the 3D components ease towards. Every boundary is continuous by construction.
*/

export const ZONE_A_Y = 0
export const ABOUT_TOP = -8
export const ABOUT_BOTTOM = -22
export const PROJECTS_BOTTOM = -36
export const ZONE_B_Y = -42

export const director = {
  camPos: new THREE.Vector3(0, 0, 6.2),
  camTarget: new THREE.Vector3(),
  camRoll: 0,
  camFov: 35,
  /** Screen-space framing: shifts the subject right of centre (world units at the target). */
  frameX: 0,
  sculpt: {
    pos: new THREE.Vector3(1.35, 0.1, 0),
    scale: 1,
    spin: 0,
    tilt: 0,
    morph: 0,
    dissolve: 0,
    churn: 0,
    visible: true,
    interactive: true,
  },
  shapes: { reveal: 0 },
  swarm: { visible: false, release: 0, pattern: 0, assemble: 0 },
  orb: { reveal: 0 },
  zoneFit: 1,
  warp: 0,
  bloomBoost: 0,
  stage: -1,
  snapping: false,
}

export function updateDirector(p, aspect) {
  const d = director
  const portrait = aspect < 0.82
  const far = portrait ? 11.2 : 9

  d.zoneFit = portrait ? clamp(aspect * 1.2, 0.52, 1) : clamp(aspect / 1.5, 0.78, 1)

  // ── Experience sub-stages (pinned section progress) ─────────────
  const q = p.exp
  const pre = eio(p.hero)
  const s1 = eio(seg(q, 0.0, 0.2)) // approach
  const s2 = eio(seg(q, 0.2, 0.4)) // dramatic rotation
  const s3 = easeInOutSine(seg(q, 0.4, 0.6)) // orbit
  const s4 = eio(seg(q, 0.6, 0.8)) // transformation
  const s5 = eio(seg(q, 0.8, 1.0)) // transition / descent
  const lead = eio(seg(q, 0.8, 0.94))
  d.stage = q <= 0 ? -1 : Math.min(4, Math.floor(q * 5))

  const inZoneB = p.transIn > 0 || p.trans > 0 || p.cta > 0

  // ── Camera ───────────────────────────────────────────────────────
  if (inZoneB) {
    const k = eio(p.transIn)
    const t = p.trans
    const ph1 = eio(seg(t, 0.0, 0.3))
    const ph2 = eio(seg(t, 0.28, 0.5))
    const ph3 = eio(seg(t, 0.64, 0.95))
    const pf = portrait ? 1.3 : 1
    let R = lerp(far, 7.2 * pf, k)
    R += (-1.0 * ph1 + 3.4 * ph2 - 2.8 * ph3) * pf // 7.2 → 6.2 → 9.6 → 6.8
    R -= 0.5 * eio(p.cta) * pf
    const az = 0.42 * bell(seg(t, 0.2, 0.85))
    const el = 0.12 * bell(seg(t, 0.3, 0.9))
    const baseY = lerp(PROJECTS_BOTTOM, ZONE_B_Y, k)
    d.camTarget.set(0, lerp(PROJECTS_BOTTOM - 2, ZONE_B_Y, k), 0)
    d.camPos.set(Math.sin(az) * Math.cos(el) * R, baseY + Math.sin(el) * R, Math.cos(az) * Math.cos(el) * R)
    const lift = (portrait ? 0.7 : 0.42) * eio(p.cta)
    d.camTarget.y -= lift
    d.camPos.y -= lift
    d.camRoll = 0
    d.camFov = lerp(40, 38, k)
  } else if (p.projects > 0) {
    const k = p.projects
    d.camPos.set(0, lerp(ABOUT_BOTTOM, PROJECTS_BOTTOM, k), far)
    d.camTarget.set(0, lerp(ABOUT_BOTTOM - 2, PROJECTS_BOTTOM - 2, k), 0)
    d.camRoll = 0
    d.camFov = 40
  } else if (p.about > 0) {
    const k = p.about
    d.camPos.set(0, lerp(ABOUT_TOP, ABOUT_BOTTOM, k), far)
    d.camTarget.set(0, lerp(ABOUT_TOP - 2, ABOUT_BOTTOM - 2, k), 0)
    d.camRoll = 0
    d.camFov = 40
  } else {
    const R0 = portrait ? 7.8 : 6.2
    let R = R0
    R = lerp(R, R0 * 0.7, s1) // 1 · move closer
    R += 0.25 * bell(s2) // 2 · breathe while it spins
    R = lerp(R, R0 * 0.72, s3) + 0.45 * bell(s3) // 3 · orbit radius
    R = lerp(R, R0 * 0.64, s4) // 4 · close-up on the transformation
    R = lerp(R, far, s5) // 5 · pull out while descending
    const az = s3 * Math.PI * 2 - 0.35 * bell(s2)
    const el = 0.42 * bell(s3) + 0.08 * bell(s4)
    const baseY = lerp(ZONE_A_Y, ABOUT_TOP, s5)
    d.camTarget.set(0, lerp(ZONE_A_Y, ABOUT_TOP - 2, lead), 0)
    d.camPos.set(Math.sin(az) * Math.cos(el) * R, baseY + Math.sin(el) * R, Math.cos(az) * Math.cos(el) * R)
    d.camRoll = 0.12 * bell(s2) - 0.05 * bell(s5)
    d.camFov = lerp(lerp(35, 32, s1) + 2 * bell(s3), 40, s5) + 10 * bell(s5)
  }

  // Keep the subject right of the copy on wide screens while the experience plays.
  d.frameX = !inZoneB && p.projects <= 0 && p.about <= 0 && !portrait ? (aspect > 1.25 ? 0.62 : 0.3) * pre * (1 - s5) : 0

  // ── Sculpture ───────────────────────────────────────────────────
  const sc = d.sculpt
  const baseScale = portrait ? 0.7 : aspect < 1.25 ? 0.86 : 1
  if (inZoneB || p.projects > 0.5) {
    const t = p.trans
    sc.pos.set(0, ZONE_B_Y, 0)
    sc.scale = baseScale * 0.92
    sc.spin = t * 2.2
    sc.tilt = 0.12
    sc.morph = 1
    sc.dissolve = seg(t, 0.06, 0.32) * 1.08
    sc.churn = 0.12 * bell(seg(t, 0.0, 0.3))
    sc.visible = sc.dissolve < 1.05
    sc.interactive = false
  } else {
    const heroX = portrait ? 0 : aspect > 1.25 ? 1.35 : 0.75
    const heroY = portrait ? 0.62 : 0.1
    sc.pos.set(lerp(heroX, 0, pre), lerp(heroY, 0, pre) + 3.4 * s5 * s5, 0)
    sc.scale = baseScale * lerp(1, portrait ? 1.12 : 1, pre) * (1 + 0.06 * s1) * (1 - 0.5 * s5)
    sc.spin = s2 * Math.PI * 1.5 + s4 * 0.7
    sc.tilt = 0.5 * bell(s2)
    sc.morph = s4
    sc.dissolve = 0
    sc.churn = 0.12 * bell(s2) + 0.22 * bell(s4)
    sc.visible = s5 < 0.995
    sc.interactive = q < 0.8
  }

  // ── Floating geometry (about) ───────────────────────────────────
  d.shapes.reveal = inZoneB ? 0 : eio(seg(q, 0.84, 1.0)) * (1 - eio(seg(p.projects, 0.3, 0.7)))

  // ── Particle metamorphosis + orb ────────────────────────────────
  const sw = d.swarm
  sw.visible = inZoneB && (p.trans > 0.05 || p.cta > 0)
  sw.release = inZoneB ? sc.dissolve : 0
  sw.pattern = seg(p.trans, 0.28, 0.46) // the attractor forms…
  sw.assemble = seg(p.trans, 0.64, 0.92) // …holds and streams, then reassembles
  d.orb.reveal = inZoneB ? eio(seg(p.trans, 0.8, 1.0)) : 0

  // ── Post-processing accents ─────────────────────────────────────
  d.warp = inZoneB ? 0 : bell(seg(q, 0.8, 1.0))
  d.bloomBoost = inZoneB ? 0.7 * bell(seg(p.trans, 0.05, 0.36)) + 0.35 * d.orb.reveal : 0.25 * bell(s4)
}
