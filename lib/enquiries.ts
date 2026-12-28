import { pool } from "./db";

export type Enquiry = { name: string; phone: string; city: string };
export type SavedEnquiry = Enquiry & { id: number; createdAt: string };

const PHONE = /^[0-9 +\-]{7,}$/;

/** Returns a trimmed enquiry, or null if any field is missing, blank, too long, or the phone is malformed. */
export function parseEnquiry(body: unknown): Enquiry | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const [name, phone, city] = [b.name, b.phone, b.city].map((v) => (typeof v === "string" ? v.trim() : ""));
  if ([name, phone, city].some((v) => !v || v.length > 200) || !PHONE.test(phone)) return null;
  return { name, phone, city };
}

export async function saveEnquiry({ name, phone, city }: Enquiry): Promise<SavedEnquiry> {
  const { rows } = await pool.query(
    "INSERT INTO franchise_enquiries (name, phone, city) VALUES ($1, $2, $3) RETURNING id, created_at",
    [name, phone, city],
  );
  return { id: rows[0].id, createdAt: rows[0].created_at.toISOString(), name, phone, city };
}
