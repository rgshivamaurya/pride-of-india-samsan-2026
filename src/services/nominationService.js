/**
 * Nomination service — verified delivery, never silently lose a lead.
 *
 * FLOW per submission:
 *  1. Build payload + save to a localStorage outbox FIRST (crash-proof).
 *  2. POST to the Apps Script web app (append to Sheet + email).
 *  3. VERIFY via GET ?action=check&referenceId= — real confirmation,
 *     not assumed success. One automatic retry, then:
 *  4. Still unconfirmed → lead stays queued, UI shows Retry + WhatsApp
 *     fallback. Queue auto-flushes on next visit / when back online.
 *     Retries are safe: the server skips duplicate Reference IDs.
 *
 * LIVE: VITE_NOMINATION_ENDPOINT env var wins; baked-in fallback keeps
 * production working if the env var is missing.
 * DEMO: only when no endpoint exists at all (local preview).
 */

const FALLBACK_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbxjfnCcy5yxZNoO0VKWQoSfWJEaVskKv8tuCK30--zrjOEPtoJrGY7sQrkzk5sw49HbLQ/exec'
const ENDPOINT = import.meta.env.VITE_NOMINATION_ENDPOINT || FALLBACK_ENDPOINT

const OUTBOX_KEY = 'poi_nomination_outbox_v1'
// Communication Team (Jivisha) — change to your preferred WhatsApp number.
const WHATSAPP_FALLBACK_NUMBER = '918219777802'
const CHECK_TIMEOUT_MS = 12000
const SOURCE = 'prideofindia.delhichhatrasansad.com'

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

/* ---------- Offline outbox (localStorage) ---------- */

export function getOutbox() {
  try {
    const raw = localStorage.getItem(OUTBOX_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function saveOutbox(list) {
  try {
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(list))
  } catch {
    /* storage full/blocked — network path still attempted */
  }
}

export function queueLead(payload) {
  const q = getOutbox()
  if (!q.some((x) => x.referenceId === payload.referenceId)) {
    q.push(payload)
    saveOutbox(q)
  }
  return q.length
}

export function dequeueLead(referenceId) {
  saveOutbox(getOutbox().filter((x) => x.referenceId !== referenceId))
}

export function whatsappLinkFor(p) {
  const lines = [
    'New nomination (website sync pending):',
    `Name: ${p.fullName || '-'}`,
    `Phone: ${p.phone || '-'}`,
    `Category: ${p.category || '-'}`,
    `Ref: ${p.referenceId || '-'}`,
  ]
  return `https://wa.me/${WHATSAPP_FALLBACK_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`
}

/* ---------- Network: POST + verified GET check ---------- */

async function postLead(payload, signal) {
  await fetch(ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    signal,
  })
}

/**
 * Returns true (row confirmed) | false (checked, row absent) |
 * null (check itself unreachable — NOT proof of failure).
 */
async function verifyDelivery(referenceId) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), CHECK_TIMEOUT_MS)
  try {
    const res = await fetch(
      `${ENDPOINT}?action=check&referenceId=${encodeURIComponent(referenceId)}`,
      { signal: ctrl.signal },
    )
    if (!res.ok) return false
    const data = await res.json()
    return data && data.found === true
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

async function postAndVerify(payload, signal) {
  await postLead(payload, signal)
  return verifyDelivery(payload.referenceId)
}

/** Re-send everything stuck in the outbox. Returns remaining count. */
export async function flushOutbox(signal) {
  const pending = getOutbox()
  for (const payload of pending) {
    try {
      let confirmed = await postAndVerify(payload, signal)
      if (confirmed !== true) {
        await postLead(payload, signal)
        confirmed = await verifyDelivery(payload.referenceId)
      }
      if (confirmed === true) dequeueLead(payload.referenceId)
    } catch {
      /* keep queued — will retry on next visit / reconnect */
    }
  }
  return getOutbox().length
}

export async function submitNomination(values, { signal } = {}) {
  const payload = {
    ...values,
    referenceId: values.referenceId || makeReferenceId(),
    submittedAt: new Date().toISOString(),
    source: SOURCE,
  }

  // Demo mode — no endpoint configured at all (local preview only).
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
      referenceId: payload.referenceId,
      message: 'Nomination received. Our team will contact you on WhatsApp / email.',
    }
  }

  // 1. Persist first — a crash/killed tab can never lose the lead.
  queueLead(payload)
  const whatsappUrl = whatsappLinkFor(payload)

  try {
    // 2. Send + verify, with one automatic retry.
    let confirmed = await postAndVerify(payload, signal)
    if (confirmed !== true) {
      await postLead(payload, signal)
      confirmed = await verifyDelivery(payload.referenceId)
    }

    if (confirmed === true) {
      dequeueLead(payload.referenceId)
      return {
        ok: true,
        referenceId: payload.referenceId,
        message: 'Nomination received. Our team will contact you on WhatsApp / email.',
      }
    }

    // 3. Missing or unconfirmable — lead stays queued for auto-retry.
    return {
      ok: false,
      queued: true,
      unverified: confirmed === null,
      referenceId: payload.referenceId,
      whatsappUrl,
      pending: getOutbox().length,
      message:
        confirmed === null
          ? 'We could not confirm delivery, so your nomination is safely saved on this device and will auto-send. You can also retry now or send it instantly on WhatsApp.'
          : 'Our server did not confirm receipt, so your nomination is safely saved on this device and will auto-send. You can also retry now or send it instantly on WhatsApp.',
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    return {
      ok: false,
      queued: true,
      referenceId: payload.referenceId,
      whatsappUrl,
      pending: getOutbox().length,
      message:
        'No connection to our server. Your nomination is safely saved on this device and will auto-send when you are back online. You can also retry now or send it instantly on WhatsApp.',
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    flushOutbox().catch(() => {})
  })
}
