import type { SavedEnquiry } from "./enquiries";

/**
 * Copies an enquiry to the "SATO Franchise Enquiries" Google Sheet through the Apps Script in
 * scripts/enquiry-sheet.gs. The database is the record; a sheet failure is logged, never shown to the visitor.
 */
export async function sendToSheet(enquiry: SavedEnquiry) {
  const url = process.env.ENQUIRY_SHEET_URL;
  if (!url) return;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
      signal: AbortSignal.timeout(20_000),
    });
    const reply = await res.text();
    if (!res.ok || !reply.includes('"ok":true')) throw new Error(`Sheet replied ${res.status}`);
  } catch (e) {
    console.error(`Enquiry ${enquiry.id} was saved but did not reach the sheet:`, e instanceof Error ? e.message : e);
  }
}
