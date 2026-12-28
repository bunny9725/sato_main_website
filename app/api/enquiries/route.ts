import { after } from "next/server";
import { parseEnquiry, saveEnquiry } from "../../../lib/enquiries";
import { sendToSheet } from "../../../lib/sheet";

export async function POST(req: Request) {
  const enquiry = parseEnquiry(await req.json().catch(() => null));
  if (!enquiry) return Response.json({ error: "Invalid enquiry" }, { status: 400 });
  const saved = await saveEnquiry(enquiry);
  after(() => sendToSheet(saved));
  return Response.json({ ok: true }, { status: 201 });
}
