import { useEffect, useMemo, useRef, useState } from 'react'
import { BadgeCheck, CheckCircle2, Loader2, MessageCircle, RotateCcw, Send, ShieldCheck, TriangleAlert } from 'lucide-react'
import { ALL_CATEGORIES_FLAT } from '../data/categories.js'
import { countWords, flushOutbox, getOutbox, submitNomination, validateNomination } from '../services/nominationService.js'
import { Reveal, SectionHeading } from '../components/ui.jsx'

const INITIAL = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  category: '',
  achievements: '',
  workLink: '',
}

function Field({ id, label, required, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-bold text-maroon-900">
        {label} {required && <span className="text-maroon-600" aria-hidden="true">*</span>}
        {required && <span className="sr-only">(required)</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-500">{hint}</p>}
      {error && (
        <p role="alert" className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <TriangleAlert className="h-3.5 w-3.5" /> {error}
        </p>
      )}
    </div>
  )
}

const inputCls = (bad) =>
  `w-full rounded-xl border bg-white px-4 py-3.5 text-base text-ink-900 placeholder:text-ink-500/50 shadow-sm transition outline-none ${
    bad
      ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-200'
      : 'border-maroon-800/20 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30'
  }`

export default function NominationForm() {
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | partial | error
  const [referenceId, setReferenceId] = useState('')
  const [failMsg, setFailMsg] = useState('')
  const [queuedInfo, setQueuedInfo] = useState(null)
  const [partialInfo, setPartialInfo] = useState(null)
  const [pendingCount, setPendingCount] = useState(0)
  const abortRef = useRef(null)

  // Auto-flush any leads saved on this device by an earlier failed attempt.
  useEffect(() => {
    let cancelled = false
    if (getOutbox().length > 0) {
      flushOutbox()
        .then((left) => {
          if (!cancelled) setPendingCount(left)
        })
        .catch(() => {})
    }
    return () => {
      cancelled = true
    }
  }, [])

  const words = useMemo(() => countWords(values.achievements), [values.achievements])
  const wordsLeft = 200 - words

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (touched[k]) {
      setErrors(validateNomination({ ...values, [k]: e.target.value }))
    }
  }
  const blur = (k) => () => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors(validateNomination(values))
  }

  async function onSubmit(e) {
    e?.preventDefault?.()
    const errs = validateNomination(values)
    setErrors(errs)
    setTouched({ fullName: true, phone: true, email: true, city: true, category: true, achievements: true })
    if (Object.keys(errs).length > 0) {
      document.getElementById('nominate-form')?.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    if (status === 'sending') return
    setStatus('sending')
    setFailMsg('')
    setQueuedInfo(null)
    abortRef.current?.abort()
    abortRef.current = new AbortController()
    try {
      const res = await submitNomination(values, { signal: abortRef.current.signal })
      if (res.ok && res.fullyDelivered) {
        setQueuedInfo(null)
        setPartialInfo(null)
        setReferenceId(res.referenceId || '')
        setPendingCount(getOutbox().length)
        setStatus('success')
        document.getElementById('nominate-success')?.focus()
      } else if (res.ok) {
        // Sheet saved, Gmail missing — saved but NOT success.
        setQueuedInfo(null)
        setPartialInfo(res)
        setReferenceId(res.referenceId || '')
        setPendingCount(getOutbox().length)
        setStatus('partial')
        document.getElementById('nominate-partial')?.focus()
      } else {
        setQueuedInfo(res)
        setFailMsg(res.message)
        setPendingCount(res.pending ?? getOutbox().length)
        setStatus('error')
        document.getElementById('nominate-alert')?.focus()
      }
    } catch (err) {
      if (err?.name === 'AbortError') return
      setFailMsg('Something interrupted your submission. Please check your connection and try again.')
      setStatus('error')
    }
  }

  function reset() {
    setValues(INITIAL)
    setErrors({})
    setTouched({})
    setStatus('idle')
    setReferenceId('')
    setFailMsg('')
    setQueuedInfo(null)
    setPartialInfo(null)
  }

  return (
    <section id="nominate" className="relative overflow-hidden bg-ivory-50 py-20 sm:py-28">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(212,175,55,0.18),transparent)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Nominations Open"
          title="Nominate for Pride of India"
          hindi="आपकी कहानी, देश के नाम"
          sub="Your work deserves to be seen. Your story deserves to be heard."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.25fr]">
          {/* Side panel */}
          <Reveal className="h-fit overflow-hidden rounded-3xl bg-maroon-900 p-8 text-ivory-50 shadow-[0_25px_70px_rgba(42,4,4,0.35)] lg:self-center">
            <p className="text-[11px] font-bold tracking-[0.3em] text-gold-300 uppercase">How it works</p>
            <h3 className="font-display mt-2 text-3xl font-semibold">Three steps to the stage of Kashi</h3>
            <ol className="mt-6 flex flex-col gap-5">
              {[
                ['01', 'Fill the form', '2 minutes. Simple, guided process.'],
                ['02', 'Get shortlisted', 'Our curation team reviews every story.'],
                ['03', 'Shine in Varanasi', 'Final celebration — 2 Nov 2026, Kashi.'],
              ].map(([n, t, d]) => (
                <li key={n} className="flex gap-4">
                  <span className="font-display grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold-500/50 text-lg text-gold-300">
                    {n.slice(1)}
                  </span>
                  <span>
                    <span className="block font-bold">{t}</span>
                    <span className="block text-sm text-ivory-200/75">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="gold-hairline my-6" aria-hidden="true" />
            <ul className="flex flex-col gap-2.5 text-sm font-semibold text-ivory-100/90">
              <li className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-gold-400" /> Last Date: 15th October 2026</li>
              <li className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold-400" /> Your details stay private & secure</li>
            </ul>
            <div className="tricolor-bar mt-6 h-1 rounded-full opacity-90" aria-hidden="true" />
          </Reveal>

          {/* Form card */}
          <Reveal delay={120}>
            <div className="rounded-3xl border border-gold-500/30 bg-white p-6 shadow-[0_25px_70px_rgba(92,10,10,0.12)] sm:p-9">
              {status === 'partial' && partialInfo ? (
                <div id="nominate-partial" tabIndex={-1} className="flex flex-col items-center gap-4 py-8 text-center outline-none">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-amber-50 ring-8 ring-amber-100">
                    <TriangleAlert className="h-10 w-10 text-amber-600" />
                  </span>
                  <h3 className="font-display text-3xl font-semibold text-maroon-800">Saved — one step left</h3>
                  <p className="max-w-md text-sm leading-relaxed text-ink-500">
                    Your nomination is <strong>saved in our records</strong> (Ref:{' '}
                    <strong className="text-maroon-800">{partialInfo.referenceId}</strong>), but our
                    email alert failed — so this is <strong>not marked successful yet</strong>.
                    Please confirm instantly on WhatsApp so your details are never missed.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={partialInfo.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-8 py-3.5 text-sm font-extrabold tracking-widest text-white uppercase shadow-lg transition hover:-translate-y-0.5 hover:brightness-95"
                    >
                      <MessageCircle className="h-4 w-4" /> Confirm on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={reset}
                      className="rounded-full border-2 border-maroon-800 px-6 py-3 text-xs font-extrabold tracking-widest text-maroon-800 uppercase transition hover:bg-maroon-800 hover:text-gold-300"
                    >
                      Nominate Another Person
                    </button>
                  </div>
                </div>
              ) : status === 'success' ? (
                <div id="nominate-success" tabIndex={-1} className="flex flex-col items-center gap-4 py-8 text-center outline-none">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-green-50 ring-8 ring-green-100">
                    <CheckCircle2 className="h-10 w-10 text-green-700" />
                  </span>
                  <h3 className="font-display text-3xl font-semibold text-maroon-800">धन्यवाद! Nomination Received</h3>
                  <p className="max-w-md text-sm leading-relaxed text-ink-500">
                    Your story has reached the Pride of India team. We will contact you on WhatsApp /
                    email if shortlisted. {referenceId && (
                      <>Reference ID: <strong className="text-maroon-800">{referenceId}</strong></>
                    )}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={reset}
                      className="rounded-full border-2 border-maroon-800 px-6 py-3 text-xs font-extrabold tracking-widest text-maroon-800 uppercase transition hover:bg-maroon-800 hover:text-gold-300"
                    >
                      Nominate Another Person
                    </button>
                    <a
                      href="#nominee"
                      className="rounded-full bg-maroon-800 px-6 py-3 text-xs font-extrabold tracking-widest text-gold-300 uppercase transition hover:bg-maroon-700"
                    >
                      View Nominees
                    </a>
                  </div>
                </div>
              ) : (
                <form id="nominate-form" onSubmit={onSubmit} noValidate aria-label="Pride of India nomination form">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="fullName" label="Full Name" required error={touched.fullName && errors.fullName}>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Aarav Sharma"
                        className={inputCls(touched.fullName && errors.fullName)}
                        value={values.fullName}
                        onChange={set('fullName')}
                        onBlur={blur('fullName')}
                        aria-invalid={Boolean(touched.fullName && errors.fullName)}
                        aria-describedby="fullName-hint"
                      />
                    </Field>
                    <Field id="phone" label="Mobile Number / WhatsApp" required error={touched.phone && errors.phone} hint="10-digit Indian mobile number.">
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="e.g. 98765 43210"
                        className={inputCls(touched.phone && errors.phone)}
                        value={values.phone}
                        onChange={set('phone')}
                        onBlur={blur('phone')}
                        aria-invalid={Boolean(touched.phone && errors.phone)}
                      />
                    </Field>
                    <Field id="email" label="Email ID" required error={touched.email && errors.email}>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        className={inputCls(touched.email && errors.email)}
                        value={values.email}
                        onChange={set('email')}
                        onBlur={blur('email')}
                        aria-invalid={Boolean(touched.email && errors.email)}
                      />
                    </Field>
                    <Field id="city" label="City / District" required error={touched.city && errors.city}>
                      <input
                        id="city"
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        placeholder="e.g. Varanasi"
                        className={inputCls(touched.city && errors.city)}
                        value={values.city}
                        onChange={set('city')}
                        onBlur={blur('city')}
                        aria-invalid={Boolean(touched.city && errors.city)}
                      />
                    </Field>
                  </div>

                  <div className="mt-5">
                    <Field id="category" label="Award Category" required error={touched.category && errors.category}>
                      <select
                        id="category"
                        name="category"
                        className={`${inputCls(touched.category && errors.category)} ${values.category ? '' : 'text-ink-500/60'}`}
                        value={values.category}
                        onChange={set('category')}
                        onBlur={blur('category')}
                        aria-invalid={Boolean(touched.category && errors.category)}
                      >
                        <option value="" disabled>Select your category…</option>
                        {ALL_CATEGORIES_FLAT.map((c) => (
                          <option key={c.no} value={`${c.no}. ${c.title}`}>
                            {c.no}. {c.title} — {c.group}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  <div className="mt-5">
                    <Field
                      id="achievements"
                      label="Your Achievements"
                      required
                      error={touched.achievements && errors.achievements}
                      hint={`${words}/200 words ${wordsLeft >= 0 ? `· ${wordsLeft} left` : `· ${-wordsLeft} over`}`}
                    >
                      <textarea
                        id="achievements"
                        name="achievements"
                        rows={5}
                        maxLength={2500}
                        placeholder="Share your journey, impact and milestones in up to 200 words…"
                        className={`${inputCls(touched.achievements && errors.achievements)} resize-y leading-relaxed`}
                        value={values.achievements}
                        onChange={set('achievements')}
                        onBlur={blur('achievements')}
                        aria-invalid={Boolean(touched.achievements && errors.achievements)}
                        aria-describedby="achievements-counter"
                      />
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ivory-200" aria-hidden="true">
                        <div
                          className={`h-full rounded-full transition-all ${words > 200 ? 'bg-red-500' : 'bg-gradient-to-r from-gold-400 to-gold-600'}`}
                          style={{ width: `${Math.min(100, (words / 200) * 100)}%` }}
                        />
                      </div>
                    </Field>
                  </div>

                  <div className="mt-5">
                    <Field id="workLink" label="Social Links" error={errors.workLink} hint="YouTube, Instagram, website, news article…">
                      <input
                        id="workLink"
                        name="workLink"
                        type="url"
                        inputMode="url"
                        placeholder="https://…"
                        className={inputCls(errors.workLink)}
                        value={values.workLink}
                        onChange={set('workLink')}
                        onBlur={() => setErrors(validateNomination(values))}
                        aria-invalid={Boolean(errors.workLink)}
                      />
                    </Field>
                  </div>

                  {status === 'error' && (
                    <div
                      id="nominate-alert"
                      role="alert"
                      tabIndex={-1}
                      className={`mt-5 rounded-xl px-4 py-3 outline-none ${
                        queuedInfo ? 'bg-amber-50 ring-1 ring-amber-300' : 'bg-red-50'
                      }`}
                    >
                      <p className={`text-sm font-semibold ${queuedInfo ? 'text-amber-900' : 'text-red-700'}`}>
                        {failMsg}
                      </p>
                      {queuedInfo && (
                        <>
                          <p className="mt-1 text-xs text-amber-800">
                            Ref: <strong>{queuedInfo.referenceId}</strong> · Saved on this device ·
                            auto-sync on · {pendingCount} pending
                          </p>
                          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                            <button
                              type="button"
                              onClick={() => onSubmit()}
                              className="inline-flex items-center justify-center gap-2 rounded-full bg-maroon-800 px-5 py-2.5 text-xs font-extrabold tracking-widest text-gold-300 uppercase transition hover:bg-maroon-700"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Retry now
                            </button>
                            <a
                              href={queuedInfo.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25d366] px-5 py-2.5 text-xs font-extrabold tracking-widest text-white uppercase transition hover:brightness-95"
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> Send on WhatsApp
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {pendingCount > 0 && status !== 'success' && status !== 'error' && (
                    <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
                      {pendingCount} nomination{pendingCount > 1 ? 's' : ''} saved on this device{' '}
                      {pendingCount > 1 ? 'are' : 'is'} syncing automatically.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="card-sheen mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-maroon-700 via-maroon-800 to-maroon-950 px-8 py-4 text-sm font-extrabold tracking-[0.2em] text-gold-300 uppercase shadow-[0_15px_45px_rgba(92,10,10,0.35)] transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
                  >
                    {status === 'sending' ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" /> Submitting…
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Submit Nomination
                      </>
                    )}
                  </button>
                  <p className="mt-4 text-center text-xs font-bold tracking-[0.18em] text-ink-500 uppercase">
                    Last Date: 15th October 2026
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
