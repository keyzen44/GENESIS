import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../../lib/store'
import { SITE } from '../../lib/site'
import MagneticButton, { ArrowIcon } from './MagneticButton'

const TYPES = ['Immersive website', 'Real-time 3D', 'Brand world', 'Installation', 'Something else']
const BUDGETS = ['< $50k', '$50–150k', '$150k+']
const ease = [0.16, 1, 0.3, 1]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Hard caps keep validation cheap and the generated mailto: URL within what mail clients accept.
const LIMITS = { name: 100, email: 254, message: 2000 }

function Field({ id, label, error, children }) {
  return (
    <label htmlFor={id} className="group block">
      <span className="flex items-center justify-between">
        <span className="eyebrow text-white/45 transition-colors group-focus-within:text-white/80">{label}</span>
        {error && (
          <span id={`${id}-error`} className="font-mono text-[10px] tracking-[0.1em] text-[#ff7a9a]">
            {error}
          </span>
        )}
      </span>
      {children}
    </label>
  )
}

const inputClass =
  'mt-3 w-full border-b border-white/15 bg-transparent pb-3 text-[17px] text-white outline-none transition-colors duration-300 placeholder:text-white/25 focus:border-white/70 focus-visible:outline-none'

/**
 * Project enquiry. There is no backend: on submit we validate, then hand a fully composed
 * message to the visitor's mail client (mailto) — every control does something real.
 */
export default function ContactModal() {
  const open = useStore((s) => s.contactOpen)
  const setOpen = useStore((s) => s.setContactOpen)
  const [form, setForm] = useState({ name: '', email: '', type: TYPES[0], budget: BUDGETS[1], message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const firstInput = useRef(null)
  const panel = useRef(null)
  const lastFocus = useRef(null)

  useEffect(() => {
    if (!open) return
    lastFocus.current = document.activeElement
    setSent(false)
    const id = setTimeout(() => firstInput.current?.focus({ preventScroll: true }), 450)
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      // simple focus trap
      if (e.key === 'Tab' && panel.current) {
        const nodes = panel.current.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])')
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id)
      window.removeEventListener('keydown', onKey)
      lastFocus.current?.focus?.({ preventScroll: true })
    }
  }, [open, setOpen])

  const update = (key) => (e) => {
    const value = LIMITS[key] ? e.target.value.slice(0, LIMITS[key]) : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    const email = form.email.trim()
    if (!form.name.trim()) next.name = 'Required'
    else if (form.name.length > LIMITS.name) next.name = 'Too long'
    if (email.length > LIMITS.email || !EMAIL_RE.test(email)) next.email = 'Enter a valid email'
    if (form.message.trim().length < 10) next.message = 'Tell us a little more'
    else if (form.message.length > LIMITS.message) next.message = 'Please keep it under 2000 characters'
    setErrors(next)
    if (Object.keys(next).length) return
    const subject = `New project — ${form.type} (${form.name.trim()})`
    const body = [
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Project: ${form.type}`,
      `Budget: ${form.budget}`,
      '',
      form.message.trim(),
    ].join('\n')
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="contact"
          data-ui
          className="fixed inset-0 z-[170] flex items-end justify-center p-3 md:items-center md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-title"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: 0.6 } }}
        >
          <motion.div
            className="absolute inset-0 bg-[#030305]/70 backdrop-blur-md"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.5 } }}
            exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.1 } }}
          />
          <motion.div
            ref={panel}
            className="glass relative max-h-[92svh] w-full max-w-[920px] overflow-y-auto rounded-[28px] bg-[#07070e]/80"
            data-lenis-prevent
            initial={{ opacity: 0, y: 60, scale: 0.97, clipPath: 'inset(8% 4% 8% 4% round 28px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)', transition: { duration: 0.9, ease } }}
            exit={{ opacity: 0, y: 40, scale: 0.98, transition: { duration: 0.45, ease: [0.7, 0, 0.84, 0] } }}
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(61,107,255,0.35),transparent_65%)] blur-2xl" />
            <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.28),transparent_65%)] blur-2xl" />

            <div className="relative flex items-start justify-between gap-6 p-6 md:p-10">
              <div>
                <div className="eyebrow mb-4">Start a project</div>
                <h2 id="contact-title" className="display text-[clamp(2.2rem,5vw,4rem)] text-white">
                  Let&apos;s create
                  <br />
                  <span className="text-gradient">something.</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
                aria-label="Close contact form"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="sent"
                  className="relative px-6 pb-10 md:px-10 md:pb-12"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease } }}
                  exit={{ opacity: 0 }}
                >
                  <div className="rounded-[20px] border border-white/10 p-6 md:p-8">
                    <div className="mb-3 flex items-center gap-3">
                      <span className="h-2 w-2 rounded-full bg-cyan shadow-[0_0_12px_#5ee7ff]" />
                      <span className="eyebrow text-white/70">Transmission ready</span>
                    </div>
                    <p className="max-w-[48ch] text-[16px] leading-relaxed text-white/75">
                      Your mail app should now be open with the message composed. If nothing happened, write to us directly at{' '}
                      <a href={`mailto:${SITE.email}`} className="text-white underline underline-offset-4">
                        {SITE.email}
                      </a>
                      .
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <MagneticButton variant="ghost" size="sm" onClick={() => setSent(false)}>
                        Edit message
                      </MagneticButton>
                      <MagneticButton variant="primary" size="sm" onClick={() => setOpen(false)}>
                        Back to the experience
                      </MagneticButton>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  onSubmit={submit}
                  className="relative grid gap-8 px-6 pb-8 md:grid-cols-2 md:gap-x-10 md:gap-y-9 md:px-10 md:pb-10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.4 } }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                >
                  <Field id="c-name" label="Your name" error={errors.name}>
                    <input
                      ref={firstInput}
                      id="c-name"
                      className={inputClass}
                      value={form.name}
                      onChange={update('name')}
                      autoComplete="name"
                      maxLength={LIMITS.name}
                      placeholder="Ada Lovelace"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'c-name-error' : undefined}
                    />
                  </Field>
                  <Field id="c-email" label="Email" error={errors.email}>
                    <input
                      id="c-email"
                      type="email"
                      className={inputClass}
                      value={form.email}
                      onChange={update('email')}
                      autoComplete="email"
                      maxLength={LIMITS.email}
                      placeholder="ada@studio.com"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'c-email-error' : undefined}
                    />
                  </Field>

                  <fieldset className="md:col-span-2">
                    <legend className="eyebrow mb-4 text-white/45">What are we building?</legend>
                    <div className="flex flex-wrap gap-2">
                      {TYPES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={form.type === t}
                          onClick={() => setForm((f) => ({ ...f, type: t }))}
                          className={`rounded-full border px-4 py-2 text-[13px] transition-all duration-300 ${
                            form.type === t
                              ? 'border-transparent bg-white text-[#05050a]'
                              : 'border-white/12 text-white/65 hover:border-white/35 hover:text-white'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="md:col-span-2">
                    <legend className="eyebrow mb-4 text-white/45">Budget</legend>
                    <div className="flex flex-wrap gap-2">
                      {BUDGETS.map((b) => (
                        <button
                          key={b}
                          type="button"
                          aria-pressed={form.budget === b}
                          onClick={() => setForm((f) => ({ ...f, budget: b }))}
                          className={`rounded-full border px-4 py-2 font-mono text-[12px] transition-all duration-300 ${
                            form.budget === b
                              ? 'border-cyan/60 bg-cyan/10 text-white'
                              : 'border-white/12 text-white/60 hover:border-white/35 hover:text-white'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div className="md:col-span-2">
                    <Field id="c-message" label="Tell us about it" error={errors.message}>
                      <textarea
                        id="c-message"
                        rows={4}
                        className={`${inputClass} resize-none`}
                        value={form.message}
                        onChange={update('message')}
                        maxLength={LIMITS.message}
                        placeholder="Goals, timeline, the feeling you want people to leave with…"
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? 'c-message-error' : undefined}
                      />
                    </Field>
                  </div>

                  <div className="flex flex-col-reverse gap-5 md:col-span-2 md:flex-row md:items-center md:justify-between">
                    <span className="text-[12px] text-white/40">Opens your mail app with everything filled in. We reply within 48h.</span>
                    <MagneticButton type="submit" variant="primary" size="md" icon={<ArrowIcon direction="up-right" />}>
                      Send transmission
                    </MagneticButton>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
