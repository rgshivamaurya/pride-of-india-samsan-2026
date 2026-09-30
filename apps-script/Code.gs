/**
 * PRIDE OF INDIA SAMMAN 2026 — Nomination receiver (v2: verified delivery)
 * ------------------------------------------------------------------------
 * SETUP / UPDATE (one time, ~5 minutes):
 * 1. Open your Google Sheet:
 *    https://docs.google.com/spreadsheets/d/1DPIVjLqfUKLZA70uZPdeG8Cs8Yuevub4m8pz6Amvh-s/edit
 * 2. Extensions → Apps Script → delete any code → paste this whole file → Save.
 * 3. Make sure the FIRST sheet has this header row (row 1):
 *    Submitted At | Reference ID | Full Name | Mobile / WhatsApp | Email |
 *    City / District | Category | Achievements | Work Link | Source
 * 4. Deploy → Manage deployments → pencil icon → Version: **New version** →
 *    Execute as: Me · Who has access: Anyone → Deploy.
 *    ⚠️ Skipping "New version" leaves the OLD code live — this is the #1 cause
 *    of "form shows success but nothing arrives".
 * 5. The Web App URL (/exec) stays the same — no website change needed.
 *
 * HOW IT WORKS:
 * - POST: validates → skips duplicates (same Reference ID) → appends one row →
 *   sends email (email failure never blocks the row) → { ok:true }.
 * - GET ?action=check&referenceId=XXX → { found:true/false } so the website can
 *   VERIFY delivery instead of assuming success.
 * - GET ?action=ping → { ok:true } health check.
 *
 * DEBUGGING MISSED LEADS: open this project → left sidebar "Executions"
 * (clock icon) → see every POST/GET of the last 30 days with errors.
 */

const NOTIFY_EMAIL = 'chhatrasansaduttarpradesh@gmail.com';
const REQUIRED_FIELDS = ['fullName', 'phone', 'category'];

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function findRowByReference(sheet, referenceId) {
  if (!referenceId || sheet.getLastRow() < 2) return -1;
  const ids = sheet
    .getRange(2, 2, sheet.getLastRow() - 1, 1)
    .getValues()
    .map(function (r) {
      return String(r[0]);
    });
  return ids.indexOf(String(referenceId));
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (lockErr) {
    return json({ ok: false, error: 'Server busy, please retry.' });
  }
  try {
    const d = JSON.parse(e.postData.contents);
    const missing = REQUIRED_FIELDS.filter(function (k) {
      return !String(d[k] || '').trim();
    });
    if (missing.length) {
      return json({ ok: false, error: 'Missing fields: ' + missing.join(', ') });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    // Idempotency: retries / double-clicks never create duplicate rows.
    if (findRowByReference(sheet, d.referenceId) !== -1) {
      return json({ ok: true, duplicate: true, referenceId: d.referenceId || '' });
    }

    sheet.appendRow([
      d.submittedAt ? new Date(d.submittedAt) : new Date(),
      d.referenceId || '',
      d.fullName || '',
      d.phone || '',
      d.email || '',
      d.city || '',
      d.category || '',
      d.achievements || '',
      d.workLink || '',
      d.source || '',
    ]);

    // Email is best-effort: quota problems must never lose the Sheet row.
    let emailed = true;
    let emailError = '';
    try {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: 'New Nomination — ' + (d.fullName || 'Pride of India Samman 2026'),
        body:
          'A new nomination was received on the Pride of India Samman 2026 website.\n\n' +
          'Reference ID: ' + (d.referenceId || '-') + '\n' +
          'Full Name: ' + (d.fullName || '-') + '\n' +
          'Mobile / WhatsApp: ' + (d.phone || '-') + '\n' +
          'Email: ' + (d.email || '-') + '\n' +
          'City / District: ' + (d.city || '-') + '\n' +
          'Category: ' + (d.category || '-') + '\n' +
          'Work Link: ' + (d.workLink || '-') + '\n\n' +
          'Achievements:\n' + (d.achievements || '-') + '\n\n' +
          '— View all leads in the Google Sheet.',
      });
    } catch (mailErr) {
      emailed = false;
      emailError = String(mailErr);
    }

    return json({
      ok: true,
      emailed: emailed,
      emailError: emailError,
      referenceId: d.referenceId || '',
    });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (x) {}
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'check' && p.referenceId) {
    try {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      return json({
        found: findRowByReference(sheet, p.referenceId) !== -1,
        referenceId: p.referenceId,
      });
    } catch (err) {
      return json({ found: false, error: String(err) });
    }
  }
  return json({
    ok: true,
    service: 'pride-of-india-nominations',
    time: new Date().toISOString(),
  });
}
