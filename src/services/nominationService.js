/**
 * Nomination service abstraction.
 *
 * LIVE MODE: set VITE_NOMINATION_ENDPOINT in a `.env` file to your Google
 * Apps Script Web App URL (see apps-script/Code.gs for the server code +
 * setup steps). Every submission is then appended to your Google Sheet AND
 * emailed to chhatrasansaduttarpradesh@gmail.com by the script.
 *
 * DEMO MODE: if the endpoint is not configured, submission is simulated
 * locally so the form can still be previewed.
 */

// Public append-only receiver (Apps Script "Anyone" access — no secret in the
// browser by design). Env var wins when set (e.g. Vercel dashboard); the
// fallback keeps production working even if the env var is missing.
const FALLBACK_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbxjfnCcy5yxZNoO0VKWQoSfWJEaVskKv8tuCK30--zrjOEPtoJrGY7sQrkzk5sw49HbLQ/exec'
const ENDPOINT = import.meta.env.VITE_NOMINATION_ENDPOINT || FALLBACK_ENDPOINT

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[6-9]\d{9}$/
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/

export function countWords(text = '') {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function validateNomination(values) {
  const errors = {}

  if (!values.fullName?.trim() || values.fullName.trim().length < 3) {
    errors.fullName = 'Please enter your full name (min 3 characters).'
  }
  const phone = (values.phone || '').replace(/[\s+-]/g, '')
  const digits = phone.slice(-10)
  if (!digits || !PHONE_RE.test(digits)) {
    errors.phone = 'Enter a valid 10-digit mobile / WhatsApp number.'
  }
  if (!values.email?.trim() || !EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (!values.city?.trim() || values.city.trim().length < 2) {
    errors.city = 'Please enter your city / district.'
  }
  if (!values.category) {
    errors.category = 'Please choose one award category.'
  }
  const words = countWords(values.achievements || '')
  if (words < 10) {
    errors.achievements = 'Tell us a little more — at least 10 words about your work.'
  } else if (words > 200) {
    errors.achievements = `Keep it within 200 words (currently ${words}).`
  }
  if (values.workLink?.trim() && !URL_RE.test(values.workLink.trim())) {
    errors.workLink = 'That link looks incomplete — include the full URL.'
  }
  return errors
}

function makeReferenceId() {
  return `POI-2026-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
}

export async function submitNomination(values, { signal } = {}) {
  const referenceId = makeReferenceId()
  const payload = {
    ...values,
    referenceId,
    submittedAt: new Date().toISOString(),
    source: 'prideofindia.delhichhatrasansad.com',
  }

  // Demo mode — no endpoint configured yet.
  if (!ENDPOINT) {
    await new Promise((resolve, reject) => {
      const t = setTimeout(resolve, 1400)
      signal?.addEventListener('abort', () => {
        clearTimeout(t)
        reject(new DOMException('Aborted', 'AbortError'))
      })
    })
    return {
      ok: true,
      demo: true,
      referenceId,
      message: 'Nomination received. Our team will contact you on WhatsApp / email.',
    }
  }

  // Live mode — Google Apps Script web app (no-cors + text/plain avoids
  // preflight issues; the script appends to the Sheet and sends the email).
  await fetch(ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    signal,
  })

  return {
    ok: true,
    referenceId,
    message: 'Nomination received. Our team will contact you on WhatsApp / email.',
  }
}
