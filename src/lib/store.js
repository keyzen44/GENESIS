import { create } from 'zustand'
import { detectTier, TIER_ORDER } from './quality'

const QUALITY_KEY = 'genesis:quality'

function readSavedQuality() {
  try {
    // `?quality=high|medium|low` pins the tier for this visit (not persisted, never auto-degraded).
    const forced = new URLSearchParams(window.location.search).get('quality')
    if (TIER_ORDER.includes(forced)) return forced
    const value = window.localStorage.getItem(QUALITY_KEY)
    return ['auto', ...TIER_ORDER].includes(value) ? value : 'auto'
  } catch {
    return 'auto'
  }
}

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const detected = detectTier()

export const useStore = create((set, get) => ({
  // ── device / rendering ─────────────────────────────
  detectedTier: detected, // 'high' | 'medium' | 'low' | 'none'
  runtimeTier: detected === 'none' ? 'low' : detected, // may be lowered by the performance monitor
  quality: readSavedQuality(), // user preference: 'auto' | 'high' | 'medium' | 'low'
  reducedMotion: prefersReduced(),
  fps: 60,

  // ── boot sequence ──────────────────────────────────
  sceneLoaded: false, // lazy 3D chunk resolved
  sceneReady: false, // shaders compiled & first frames rendered
  introDone: false, // preloader finished, hero intro playing

  // ── ui ─────────────────────────────────────────────
  menuOpen: false,
  contactOpen: false,
  activeProject: null,
  activeSection: 'home',
  cursor: { variant: 'default', label: '' },

  // ── actions ────────────────────────────────────────
  setQuality: (quality) => {
    try {
      window.localStorage.setItem(QUALITY_KEY, quality)
    } catch {
      /* private mode */
    }
    set({ quality, runtimeTier: get().detectedTier === 'none' ? 'low' : get().detectedTier })
  },
  degradeTier: () => {
    const { runtimeTier, quality } = get()
    if (quality !== 'auto') return
    const index = TIER_ORDER.indexOf(runtimeTier)
    if (index > -1 && index < TIER_ORDER.length - 1) set({ runtimeTier: TIER_ORDER[index + 1] })
  },
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setFps: (fps) => set({ fps }),
  setSceneLoaded: () => set({ sceneLoaded: true }),
  setSceneReady: () => set({ sceneReady: true }),
  setIntroDone: () => set({ introDone: true }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setContactOpen: (contactOpen) => set({ contactOpen, menuOpen: false }),
  openProject: (activeProject) => set({ activeProject, menuOpen: false }),
  closeProject: () => set({ activeProject: null }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setCursor: (variant = 'default', label = '') => {
    const current = get().cursor
    if (current.variant !== variant || current.label !== label) set({ cursor: { variant, label } })
  },
}))

/** Effective rendering tier, honouring the user's manual override. */
export const selectTier = (s) => (s.detectedTier === 'none' ? 'none' : s.quality === 'auto' ? s.runtimeTier : s.quality)
