/**
 * PRIDE OF INDIA SAMMAN 2026 — Nomination receiver
 * ------------------------------------------------
 * SETUP (one time, ~5 minutes):
 * 1. Open your Google Sheet:
 *    https://docs.google.com/spreadsheets/d/1DPIVjLqfUKLZA70uZPdeG8Cs8Yuevub4m8pz6Amvh-s/edit
 * 2. Extensions → Apps Script → delete any code → paste this whole file → Save.
 * 3. Make sure the FIRST sheet has this header row (row 1):
 *    Submitted At | Reference ID | Full Name | Mobile / WhatsApp | Email |
 *    City / District | Category | Achievements | Work Link | Source
 * 4. Deploy → New deployment → type "Web app" →
 *    Execute as: Me · Who has access: Anyone → Deploy.
 * 5. Copy the Web App URL (ends in /exec) and put it in the website's `.env`:
 *    VITE_NOMINATION_ENDPOINT=https://script.google.com/macros/s/XXXX/exec
 * 6. Rebuild/redeploy the website. Test with one nomination.
 *
 * Every submission is appended as a new row AND emailed to
 * chhatrasansaduttarpradesh@gmail.com automatically.
 */

const NOTIFY_EMAIL = 'chhatrasansaduttarpradesh@gmail.com';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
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

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
