// Device capability detection + per-tier rendering budgets.

export const QUALITY = {
  high: {
    tier: 'high',
    dpr: 1.75,
    post: true,
    msaa: 4,
    sculptDetail: 72,
    physical: true,
    iridescence: false,
    dust: 2600,
    particles: 9000,
    envRes: 256,
    turbulence: true,
    shapes: 'full',
  },
  medium: {
    tier: 'medium',
    dpr: 1.5,
    post: true,
    msaa: 2,
    sculptDetail: 48,
    physical: true,
    iridescence: false,
    dust: 1500,
    particles: 5500,
    envRes: 128,
    turbulence: true,
    shapes: 'full',
  },
  // Lightweight 3D fallback for low-power devices: lean geometry, no post-processing.
  low: {
    tier: 'low',
    dpr: 1,
    post: false,
    msaa: 0,
    sculptDetail: 26,
    physical: false,
    iridescence: false,
    dust: 650,
    particles: 2600,
    envRes: 64,
    turbulence: false,
    shapes: 'lite',
  },
}

export const TIER_ORDER = ['high', 'medium', 'low']

export function getGLInfo() {
  if (typeof document === 'undefined') return { ok: false, renderer: '' }
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2')
    if (!gl) return { ok: false, renderer: '' }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return { ok: true, renderer: String(renderer || '') }
  } catch {
    return { ok: false, renderer: '' }
  }
}

/**
 * Returns 'high' | 'medium' | 'low' | 'none'.
 * `?quality=high|medium|low` in the URL forces a tier (handy for testing).
 */
export function detectTier() {
  if (typeof window === 'undefined') return 'medium'

  const gl = getGLInfo()
  if (!gl.ok) return 'none'

  const forced = new URLSearchParams(window.location.search).get('quality')
  if (TIER_ORDER.includes(forced)) return forced

  const renderer = gl.renderer.toLowerCase()
  const cores = navigator.hardwareConcurrency || 4
  const memory = navigator.deviceMemory || 8
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const minSide = Math.min(window.screen.width, window.screen.height)

  const software = /swiftshader|llvmpipe|softpipe|software|basic render/.test(renderer)
  const weakGPU =
    /mali-(4|t[0-9])|adreno \(tm\) [2-5]\d\d|powervr|sgx|gma|intel\(r\) hd graphics( [2-5]\d{3})?$/.test(renderer)

  if (software || weakGPU || cores <= 2 || memory <= 2) return 'low'
  if (coarse || cores <= 4 || memory <= 4 || minSide < 700) return 'medium'
  return 'high'
}
