/**
 * PRIDE OF INDIA SAMMAN 2026 — Nomination receiver (v3: delivery-gated + free backup dataset)
 * --------------------------------------------------------------------------------------------
 * SETUP / UPDATE:
 * 1. Sheet → Extensions → Apps Script → paste this whole file → Save.
 * 2. Row 1 of the "nominee: registration leads" tab must be (11 columns):
 *    Submitted At | Reference ID | Full Name | Mobile / WhatsApp | Email |
 *    City / District | Category | Achievements | Work Link | Source | Email Sent
 *    (If it has only 10 columns, just add "Email Sent" in K1 of THAT tab.)
 * 3. Deploy → Manage deployments → pencil → Version: **New version** →
 *    Execute as: Me · Who has access: Anyone → Deploy.
 *    ⚠️ Without "New version" the OLD code stays live.
 * 4. URL stays the same — no website change needed.
 *
 * DELIVERY RULES (enforced with the website):
 * - Sheet row + Gmail BOTH confirmed → website shows SUCCESS.
 * - Sheet row saved but Gmail failed → website shows "saved, confirm on WhatsApp".
 * - No Sheet row → website shows UNSUCCESSFUL + WhatsApp redirect. Nothing is
 *   ever silently marked successful.
 *
 * FREE BACKUP DATASET (so no lead is ever lost) — every lead is fanned out to:
 *  1. Primary Google Sheet (this spreadsheet) ................. always
 *  2. Backup Google Sheet (set BACKUP_SHEET_ID below) ......... free, 2 min setup
 *  3. Gmail notification ..................................... always (best-effort)
 *  4. Telegram instant alert (set TELEGRAM_* below) ........... free, 5 min setup
 *  5. Visitor's own browser outbox (auto-retry) .............. built into site
 *
 * BACKUP SHEET setup (free): create a second spreadsheet (or a copy),
 * open it, copy the ID from its URL (.../d/THIS_PART/edit), paste below.
 *
 * TELEGRAM setup (free): message @BotFather → /newbot → copy the token →
 * message your bot once → open https://api.telegram.org/bot<TOKEN>/getUpdates →
 * copy your numeric chat "id" → paste both below.
 *
 * DEBUGGING: left sidebar "Executions" (clock icon) → 30 days of runs + errors.
 */

const NOTIFY_EMAIL = 'chhatrasansaduttarpradesh@gmail.com';
const REQUIRED_FIELDS = ['fullName', 'phone', 'category'];
// Leads ALWAYS go to this tab (matched case-insensitively; falls back to the
// first tab only if no tab matches). Rename-safe: ignores extra spaces/case.
const LEADS_SHEET_NAME = 'nominee: registration leads';

// Optional free backup destinations — leave '' to skip.
const BACKUP_SHEET_ID = '';
const TELEGRAM_BOT_TOKEN = '';
const TELEGRAM_CHAT_ID = '';

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/** The leads tab, found by name (case/space-insensitive), else first tab. */
function leadsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ss.getSheets();
  const want = String(LEADS_SHEET_NAME).toLowerCase().trim();
  for (let i = 0; i < sheets.length; i++) {
    if (String(sheets[i].getName()).toLowerCase().trim() === want) return sheets[i];
  }
  return sheets[0];
}

/** 0-based index into column B (Reference ID), or -1. */
function findRowIndex(sheet, referenceId) {
  if (!referenceId || sheet.getLastRow() < 2) return -1;
  const ids = sheet
    .getRange(2, 2, sheet.getLastRow() - 1, 1)
    .getValues()
    .map(function (r) {
      return String(r[0]);
    });
  return ids.indexOf(String(referenceId));
}

function rowValues(d, emailSent) {
  return [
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
    emailSent, // column K: 'YES' / 'NO'
  ];
}

function emailBody(d) {
  return (
    'A new nomination was received on the Pride of India Samman 2026 website.\n\n' +
    'Reference ID: ' + (d.referenceId || '-') + '\n' +
    'Full Name: ' + (d.fullName || '-') + '\n' +
    'Mobile / WhatsApp: ' + (d.phone || '-') + '\n' +
    'Email: ' + (d.email || '-') + '\n' +
    'City / District: ' + (d.city || '-') + '\n' +
    'Category: ' + (d.category || '-') + '\n' +
    'Work Link: ' + (d.workLink || '-') + '\n\n' +
    'Achievements:\n' + (d.achievements || '-') + '\n\n' +
    '— View all leads in the Google Sheet.'
  );
}

function trySendEmail(d) {
  try {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: 'New Nomination — ' + (d.fullName || 'Pride of India Samman 2026'),
      body: emailBody(d),
    });
    return { sent: true, error: '' };
  } catch (err) {
    return { sent: false, error: String(err) };
  }
}

function tryBackupSheet(d, emailSent) {
  if (!BACKUP_SHEET_ID) return { done: false };
  try {
    SpreadsheetApp.openById(BACKUP_SHEET_ID)
      .getSheets()[0]
      .appendRow(rowValues(d, emailSent));
    return { done: true };
  } catch (err) {
    return { done: false, error: String(err) };
  }
}

function tryTelegram(d) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return { done: false };
  try {
    const text =
      '🏆 New Nomination — Pride of India 2026\n' +
      'Ref: ' + (d.referenceId || '-') + '\n' +
      'Name: ' + (d.fullName || '-') + '\n' +
      'Phone: ' + (d.phone || '-') + '\n' +
      'City: ' + (d.city || '-') + '\n' +
      'Category: ' + (d.category || '-');
    UrlFetchApp.fetch(
      'https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/sendMessage',
      {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: text }),
        muteHttpExceptions: true,
      }
    );
    return { done: true };
  } catch (err) {
    return { done: false, error: String(err) };
  }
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

    const sheet = leadsSheet();
    const existing = findRowIndex(sheet, d.referenceId);

    // Idempotent retry: row exists → heal the email flag instead of duplicating.
    if (existing !== -1) {
      const rowNum = existing + 2;
      let emailed = String(sheet.getRange(rowNum, 11).getValue() || '') === 'YES';
      let emailError = '';
      if (!emailed) {
        const mail = trySendEmail(d);
        emailed = mail.sent;
        emailError = mail.error;
        sheet.getRange(rowNum, 11).setValue(emailed ? 'YES' : 'NO');
        if (emailed) tryTelegram(d);
      }
      return json({
        ok: true,
        duplicate: true,
        emailed: emailed,
        emailError: emailError,
        referenceId: d.referenceId || '',
      });
    }

    // 1. Primary dataset row first — nothing else can lose it.
    sheet.appendRow(rowValues(d, ''));

    // 2. Email (isolated — quota failure never blocks the row).
    const mail = trySendEmail(d);
    sheet.getRange(sheet.getLastRow(), 11).setValue(mail.sent ? 'YES' : 'NO');

    // 3 + 4. Free backup dataset fan-out (both non-blocking).
    tryBackupSheet(d, mail.sent ? 'YES' : 'NO');
    if (mail.sent) tryTelegram(d);

    return json({
      ok: true,
      emailed: mail.sent,
      emailError: mail.error,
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
    const sheet = leadsSheet();
      const idx = findRowIndex(sheet, p.referenceId);
      const emailed =
        idx !== -1
          ? String(sheet.getRange(idx + 2, 11).getValue() || '') === 'YES'
          : false;
      return json({ found: idx !== -1, emailed: emailed, referenceId: p.referenceId });
    } catch (err) {
      return json({ found: false, emailed: false, error: String(err) });
    }
  }
  return json({
    ok: true,
    service: 'pride-of-india-nominations',
    time: new Date().toISOString(),
  });
}
