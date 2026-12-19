import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/*
  Security — the dev and preview servers are PRIVATE by default: they listen on localhost only
  and keep Vite's Host-header allowlist (its DNS-rebinding protection). To reach them from
  another device or through a remote preview proxy, opt in explicitly and scope the allowlist
  to that proxy's domain (a leading dot also allows its subdomains):

    DEV_HOST=0.0.0.0 DEV_ALLOWED_HOSTS=.my-preview-proxy.dev npm run dev

  Never use `allowedHosts: true` — it lets any website read the dev server via DNS rebinding.
*/
const host = process.env.DEV_HOST || 'localhost'
const allowedHosts = (process.env.DEV_ALLOWED_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean)

/*
  Content-Security-Policy, injected into production builds only (the dev server relies on an
  inline React Refresh preamble). Every script, chunk, font and image is self-hosted, so the
  policy allows no third-party origins, no eval, no plugins, no <base> hijacking and form
  posts only to this origin. Inline *styles* stay allowed: the boot splash <style> in
  index.html plus style attributes written by the animation libraries.
  If you add a third-party service (analytics, forms API, CDN), extend the matching directive.
*/
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-src 'none'",
].join('; ')

/** Response headers for `vite preview` (mirror these on your production host). */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
}

function contentSecurityPolicy() {
  return {
    name: 'genesis:content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      // head-prepend: a CSP <meta> only governs the markup that follows it.
      handler: () => [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
          injectTo: 'head-prepend',
        },
      ],
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
  server: {
    host,
    port: 5173,
    strictPort: true,
    allowedHosts,
  },
  preview: {
    host,
    port: 4173,
    strictPort: true,
    allowedHosts,
    headers: SECURITY_HEADERS,
  },
  build: {
    target: 'es2022',
    // three.js + postprocessing live in a lazily-loaded chunk; keep the warning meaningful.
    chunkSizeWarningLimit: 1400,
  },
})
