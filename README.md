# GENESIS

**Beyond the Boundaries of Reality.**

An immersive, scroll-choreographed WebGL landing page. A liquid-chrome sculpture
floats in a dark studio, reacts to the cursor, dissolves into thousands of GPU particles
that trace a strange attractor, and reassembles into a glowing orb for the final call to action.

Built with React 19, Vite, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger,
Framer Motion, Tailwind CSS v4, Lenis and Zustand.

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the production build
```

## The experience

| Section | What happens |
| --- | --- |
| **Hero** | Liquid-chrome sculpture: continuous rotation and morphing, mouse parallax, brighter lights on hover, click to morph, drag to rotate with inertia. |
| **Experience** (5 stages) | Scroll-synced ScrollTrigger story. The sculpture approaches, spins dramatically, the camera orbits, the sculpture transforms into a futuristic form, then the camera descends into the next section. |
| **About** | "We don't follow the future. We create it." Scroll-scrubbed word reveal, parallax, floating 3D geometry. |
| **Projects** | Three case-study cards with 3D tilt, depth layers, SVG ripple distortion on hover, animated titles and a full-screen case-study overlay. |
| **Metamorphosis** | The sculpture dissolves into glowing particles (released exactly from its surface). They stream along a Lorenz attractor, react to the cursor, then reassemble into the orb. |
| **Final CTA** | A slowly rotating energy orb with particle rings. "Ready to enter the next dimension?" opens a validated contact form. |

### Micro-interactions

- Custom cursor with contextual labels.
- Magnetic buttons with animated borders.
- Lenis smooth scroll.
- Split-text reveals.
- Scroll-progress rail and per-section progress.
- Page-curtain transitions for long jumps.
- Preloader tied to real font, scene and shader readiness.

## Performance & accessibility

- **Adaptive quality tiers** (`high` / `medium` / `low`) are picked from GPU, memory and screen. They control:
  - DPR, MSAA and post-processing;
  - geometry detail and particle counts;
  - environment resolution and turbulence.

  A runtime `PerformanceMonitor` drops a tier if the frame rate collapses. To force a tier, use `?quality=low|medium|high` or the **Quality** toggle in the footer.
- **No-WebGL2 fallback:** devices without WebGL2 get a lightweight CSS-animated fallback.
- **Lazy loading:** the entire 3D scene is a lazy chunk, so the DOM paints first.
- **Reduced motion:** `prefers-reduced-motion` is honoured live. The footer's **Motion → Calm** toggle does the same on demand.
- **Touch:** touch-friendly controls and a dedicated mobile menu.
- **Clean-up:** geometries, materials and textures are disposed on unmount. The render loop switches to on-demand while the full-screen case study covers the scene.

## Security

- **The dev and preview servers are private by default.**
  - They bind to `localhost` only and keep Vite's Host-header allowlist, which protects against DNS rebinding.
  - To reach them from another device or through a remote preview proxy, opt in explicitly. Scope the allowlist to that host; a leading dot also allows its subdomains:

    ```bash
    DEV_HOST=0.0.0.0 DEV_ALLOWED_HOSTS=.my-preview-proxy.dev npm run dev
    ```

  - Never set `allowedHosts: true`. It lets any website read your dev server through DNS rebinding.
- **Production builds ship a strict Content-Security-Policy** as a `<meta>` tag (see `vite.config.js`).
  - Scripts, fonts and images may load only from this origin.
  - No `eval`, no plugins (`object-src 'none'`), no `<base>` hijacking, and forms may post only to this origin.
  - If you add a third-party service (analytics, a forms API, a CDN), extend the matching directive.
- **Recommended response headers on your production host.** `vite preview` already sends the first three:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
  - `Strict-Transport-Security` (HTTPS only)
  - The CSP above sent as a real header. Add `frame-ancestors` there if the site must not be embedded; `frame-ancestors` is ignored in `<meta>`.
- **Contact form:**
  - Input is length-capped and validated client-side.
  - The `mailto:` subject and body are URI-encoded, so input cannot inject extra recipients or headers.
  - There is no backend, so no user data is stored or transmitted by the site itself.
- **Supply chain:** dependencies are locked in `package-lock.json`. Run `npm audit` before releases.

## Project structure

```
src/
├── App.jsx                     # composition, scroll lock, reduced-motion wiring
├── main.jsx
├── scenes/MainScene.jsx        # <Canvas>, shader warm-up, performance guard
├── components/
│   ├── Navbar/                 # glass navbar + animated mobile menu
│   ├── Hero/
│   ├── LiquidSculpture/        # the chrome sculpture (hover / click / drag)
│   ├── Experience/             # 5-stage scroll story (DOM layer)
│   ├── About/                  # section + FloatingShapes (3D)
│   ├── Projects/               # cards, case-study overlay
│   ├── ParticleTransition/     # section + ParticleSwarm (GPU particles)
│   ├── FinalCTA/               # section, EnergyOrb (3D), Footer
│   ├── three/                  # CameraRig, Studio lighting, Atmosphere, Effects
│   └── ui/                     # cursor, magnetic button, split text, modals, preloader…
├── hooks/                      # useMousePosition, useScrollProgress
├── shaders/                    # liquidMaterial, swarmMaterial, orbMaterial, atmosphere, noise
├── lib/                        # choreography (scroll → scene director), store, quality, scroll helpers, content
└── styles/global.css           # Tailwind v4 theme + design tokens
```

### How the choreography works

1. ScrollTrigger instances (`useScrollProgress`) publish normalised progress for every section into a shared mutable state. Nothing re-renders.
2. Every frame, `lib/choreography.js` turns that progress into a single **director** object. It holds:
   - the camera pose;
   - the sculpture transform, morph and dissolve;
   - the swarm phases;
   - the orb reveal;
   - the bloom accents.
3. The 3D components only read the director and damp toward it. This keeps the DOM copy and the WebGL scene frame-locked to the scroll position.
