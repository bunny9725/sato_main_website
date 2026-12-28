/**
 * Writes to the Google Sheet "SATO Franchise Enquiry". The website posts each new enquiry here.
 * Set SHEET_ID to the id in the sheet's link.
 * Deploy > New deployment > Web app, execute as "Me", access "Anyone".
 * Put the /exec link in Vercel as ENQUIRY_SHEET_URL and keep it private: whoever has it can add rows.
 */
const SHEET_ID = 'SHEET_ID_HERE';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents);
    const id = Number(d.id);
    const when = new Date(d.createdAt);
    if (!id || isNaN(when)) return reply({ ok: false });

    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Enquiries');
    const last = sheet.getLastRow();
    const old = last > 1 ? sheet.getRange(2, 1, last - 1, 4).getValues() : [];
    if (old.some((r) => Number(r[0]) === id)) return reply({ ok: true });

    const digits = (p) => String(p).replace(/\D/g, '').slice(-10);
    const first = old.find((r) => digits(r[3]) === digits(d.phone));
    // The leading ' keeps typed text as text, so "=..." can never run as a formula.
    const text = (v) => "'" + String(v || '').slice(0, 200);
    sheet.getRange(last + 1, 1, 1, 8).setValues([[
      id, when, text(d.name), text(d.phone), text(d.city),
      first ? 'Repeat' : 'New', '', first ? 'Same phone as No. ' + first[0] : '',
    ]]);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
