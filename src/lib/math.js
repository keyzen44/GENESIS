// Small, allocation-free math helpers shared by the DOM and the WebGL scene.

export const clamp = (v, min = 0, max = 1) => (v < min ? min : v > max ? max : v)
export const lerp = (a, b, t) => a + (b - a) * t

/** Local 0→1 progress of `p` inside the window [a, b]. */
export const seg = (p, a, b) => clamp((p - a) / (b - a))

export const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** 0 → 1 → 0 hump over t ∈ [0, 1]. */
export const bell = (t) => Math.sin(Math.PI * clamp(t))

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
export const easeInCubic = (t) => t * t * t
export const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
export const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2)
export const easeInOutExpo = (t) =>
  t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2
export const easeOutBack = (t, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)

/** Frame-rate independent exponential smoothing. */
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt))

export function dampVec3(v, target, lambda, dt) {
  const t = 1 - Math.exp(-lambda * dt)
  v.x += (target.x - v.x) * t
  v.y += (target.y - v.y) * t
  v.z += (target.z - v.z) * t
  return v
}

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
