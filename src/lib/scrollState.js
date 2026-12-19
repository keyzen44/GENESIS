// Mutable, frame-level state shared between the DOM layer (GSAP / Lenis / pointer)
// and the WebGL scene. Plain objects — never React state — so reading them inside
// useFrame never triggers a re-render.

/** Section progress (0 → 1) written by ScrollTriggers, read by the 3D director. */
export const progress = {
  hero: 0, // hero scrolls out of view
  exp: 0, // pinned 5-stage experience
  about: 0,
  projects: 0,
  transIn: 0, // transition section scrolling into view
  trans: 0, // pinned particle metamorphosis
  cta: 0,
}

/** Live ScrollTrigger instances keyed like `progress` (source of truth when present). */
export const triggers = {}

export function readProgress() {
  for (const key in triggers) {
    const st = triggers[key]
    if (st) progress[key] = st.progress
  }
  return progress
}

/** Global scroll telemetry (from Lenis, or native scroll as a fallback). */
export const scroll = {
  y: 0,
  velocity: 0,
  direction: 0,
  progress: 0,
  /** Frames during which the 3D scene should jump to its targets without easing. */
  snapFrames: 0,
}

/** Pointer in normalized device coordinates (x: -1 → 1 left→right, y: -1 → 1 bottom→top). */
export const pointer = {
  x: 0,
  y: 0,
  clientX: 0,
  clientY: 0,
  active: false,
  type: 'mouse',
  overUI: false, // pointer is over an interactive DOM element (buttons, links…)
}

/** Cross-layer interaction flags. */
export const interaction = {
  sculptHover: 0, // eased 0 → 1 while the sculpture is hovered
  ctaHover: false, // final CTA button hovered → orb glows brighter
  morphRequests: 0, // increment to ask the sculpture to morph (keyboard / button access)
}

/** Handles to scene objects other systems need (e.g. particles sample the sculpture). */
export const sceneRefs = {
  sculptMesh: null,
}
