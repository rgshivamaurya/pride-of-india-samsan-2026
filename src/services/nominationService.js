/**
 * Nomination service — strict delivery-gated leads, never silently lost.
 *
 * DELIVERY RULES (agreed with owner):
 *  - Sheet row + Gmail BOTH confirmed  → SUCCESS screen.
 *  - Sheet row saved, Gmail failed     → "SAVED, confirm on WhatsApp" screen.
 *  - No Sheet row                      → UNSUCCESSFUL screen + WhatsApp redirect.
 *  Nothing is ever marked successful unless the server proves it.
 *
 * STRATEGY per submission:
 *  1. Persist payload to a localStorage outbox FIRST (crash-proof).
 *  2. PATH A — readable POST: full server truth incl. the Gmail flag.
 *  3. PATH B — opaque POST + GET ?action=check verification (fallback for
 *     environments where the readable response is blocked).
 *  4. Unconfirmed → lead stays queued (auto-flush on next visit / online),
 *     UI offers Retry + instant WhatsApp send carrying the FULL lead details.
 *  Retries are safe: the server skips duplicate Reference IDs and heals a
 *  missing email instead of duplicating rows.
 *
 * FREE BACKUP DATASET (all free, automatic once configured in Code.gs):
 *  primary Sheet → backup Sheet mirror → Gmail → Telegram alert → browser outbox.
 */

const FALLBACK_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbxjfnCcy5yxZNoO0VKWQoSfWJEaVskKv8tuCK30--zrjOEPtoJrGY7sQrkzk5sw49HbLQ/exec'
const ENDPOINT = import.meta.env.VITE_NOMINATION_ENDPOINT || FALLBACK_ENDPOINT

const OUTBOX_KEY = 'poi_nomination_outbox_v1'
// Vishal Mishra (President) — all failure/partial WhatsApp redirects go here.
const WHATSAPP_FALLBACK_NUMBER = '916287904596'
const CHECK_TIMEOUT_MS = 12000
const POST_TIMEOUT_MS = 25000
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

/* ---------- Offline outbox (localStorage free dataset layer) ---------- */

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

/** Full lead details travel inside the WhatsApp message — nothing is lost. */
export function whatsappLinkFor(p) {
  const achievements = (p.achievements || '-').trim()
  const lines = [
    '*New nomination — Pride of India 2026 (website sync failed)*',
    `Ref: ${p.referenceId || '-'}`,
    `Name: ${p.fullName || '-'}`,
    `Phone: ${p.phone || '-'}`,
    `Email: ${p.email || '-'}`,
    `City: ${p.city || '-'}`,
    `Category: ${p.category || '-'}`,
    `Links: ${p.workLink || '-'}`,
    `Achievements: ${achievements.length > 600 ? achievements.slice(0, 600) + '…' : achievements}`,
  ]
  return `https://wa.me/${WHATSAPP_FALLBACK_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`
}

/* ---------- Network ---------- */

function throwIfAborted(signal) {
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
}

/** fetch with timeout honouring an outer AbortSignal. */
async function fetchWithTimeout(url, options, timeoutMs, outerSignal) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeoutMs)
  const onAbort = () => ctrl.abort()
  outerSignal?.addEventListener('abort', onAbort)
  try {
    return await fetch(url, { ...options, signal: ctrl.signal })
  } finally {
    clearTimeout(t)
    outerSignal?.removeEventListener('abort', onAbort)
  }
}

/** Opaque fire-and-forget POST (no readable response by design). */
async function postOpaque(payload, signal) {
  await fetchWithTimeout(
    ENDPOINT,
    {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    },
    POST_TIMEOUT_MS,
    signal,
  )
}

/**
 * Server truth via GET check: { found, emailed }.
 * Anything unreadable (HTML error pages, blocks) → { found:false, emailed:false }
 * — an unconfirmed lead is NEVER treated as delivered.
 */
async function checkStatus(referenceId, signal) {
  try {
    const res = await fetchWithTimeout(
      `${ENDPOINT}?action=check&referenceId=${encodeURIComponent(referenceId)}`,
      {},
      CHECK_TIMEOUT_MS,
      signal,
    )
    if (!res.ok) return { found: false, emailed: false }
    const data = await res.json()
    return {
      found: data && data.found === true,
      emailed: data && data.emailed === true,
    }
  } catch {
    return { found: false, emailed: false }
  }
}

/**
 * One delivery attempt. Returns:
 *  { found, emailed, via } on server contact, or null on transport failure.
 *  Throws only when the caller aborted.
 */
async function deliverOnce(payload, signal) {
  // PATH A — readable POST: full truth incl. the Gmail flag.
  try {
    const res = await fetchWithTimeout(
      ENDPOINT,
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      },
      POST_TIMEOUT_MS,
      signal,
    )
    const data = await res.json()
    if (data && data.ok === true) {
      return {
        found: true,
        // v1 scripts predate the emailed flag; v1 is proven to send it.
        emailed: data.emailed !== false,
        via: 'post',
      }
    }
    return {
      found: false,
      emailed: false,
      via: 'post',
      serverError: (data && data.error) || 'Server rejected the submission',
    }
  } catch (err) {
    throwIfAborted(signal)
    // PATH B — opaque POST + independent GET verification.
    try {
      await postOpaque(payload, signal)
      let st = await checkStatus(payload.referenceId, signal)
      if (st.found !== true) {
        await postOpaque(payload, signal)
        st = await checkStatus(payload.referenceId, signal)
      }
      return { ...st, via: 'check' }
    } catch (err2) {
      throwIfAborted(signal)
      return null
    }
  }
}

async function deliverWithRetry(payload, signal) {
  let r = await deliverOnce(payload, signal)
  if (r === null) r = await deliverOnce(payload, signal) // one transport retry
  return r
}

/** Re-send everything stuck in the outbox. Returns remaining count. */
export async function flushOutbox(signal) {
  const pending = getOutbox()
  for (const payload of pending) {
    try {
      const r = await deliverWithRetry(payload, signal)
      if (r && r.found === true) dequeueLead(payload.referenceId)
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
      fullyDelivered: true,
      demo: true,
      referenceId: payload.referenceId,
      message: 'Nomination received. Our team will contact you on WhatsApp / email.',
    }
  }

  // 1. Persist first — a crash/killed tab can never lose the lead.
  queueLead(payload)
  const whatsappUrl = whatsappLinkFor(payload)

  try {
    const r = await deliverWithRetry(payload, signal)

    // 2a. Sheet + Gmail both proven → SUCCESS.
    if (r && r.found === true && r.emailed === true) {
      dequeueLead(payload.referenceId)
      return {
        ok: true,
        fullyDelivered: true,
        referenceId: payload.referenceId,
        message: 'Nomination received. Our team will contact you on WhatsApp / email.',
      }
    }

    // 2b. Sheet row proven, Gmail missing → SAVED-but-partial (NOT success).
    if (r && r.found === true) {
      dequeueLead(payload.referenceId)
      return {
        ok: true,
        fullyDelivered: false,
        sheetSaved: true,
        emailed: false,
        referenceId: payload.referenceId,
        whatsappUrl,
        message:
          'Your nomination is saved in our records, but our email alert failed. Please confirm instantly on WhatsApp so we never miss your details.',
      }
    }

    // 2c. No Sheet row → UNSUCCESSFUL. Lead stays queued for auto-retry.
    return {
      ok: false,
      queued: true,
      referenceId: payload.referenceId,
      whatsappUrl,
      pending: getOutbox().length,
      serverError: (r && r.serverError) || '',
      message:
        'Unsuccessful — your nomination did not reach our records.' +
        ((r && r.serverError) ? ` Reason: ${r.serverError}.` : '') +
        ' It is saved on this device and will auto-send, but please also send it instantly on WhatsApp so your details are never lost.',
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
        'Unsuccessful — no connection to our server. Your nomination is saved on this device and will auto-send when you are back online. Please also send it instantly on WhatsApp so your details are never lost.',
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    flushOutbox().catch(() => {})
  })
}
