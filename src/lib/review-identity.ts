/**
 * Reader reviews live in `public.book_ratings` (the only ratings table that
 * exists in production). That table requires a `user_email` that is unique per
 * book, but the public review form deliberately asks only for a display name —
 * no personal data. We therefore store the display name plus a random
 * anonymous address in the conventional `Name <anon-id@domain>` shape, and
 * parse the name back out when reading.
 *
 * Existing rows with a plain email (legacy/admin data) fall back to the local
 * part of the address.
 */

const ANON_DOMAIN = "readers.sahityaniketan.local";
const ANON_PATTERN = new RegExp(
  `^\\s*"?([^"<]+?)"?\\s*<\\s*anon-[a-z0-9-]+@${ANON_DOMAIN.replace(/\./g, "\\.")}\\s*>\\s*$`,
  "i"
);

export const REVIEWER_NAME_MAX = 60;

export function cleanReviewerName(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F<>"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, REVIEWER_NAME_MAX);
}

export function encodeReviewerEmail(name: string): string {
  const clean = cleanReviewerName(name) || "वाचक";
  const id =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  return `${clean} <anon-${id}@${ANON_DOMAIN}>`;
}

export function parseReviewerName(userEmail?: string | null): string {
  const raw = (userEmail || "").trim();
  if (!raw) return "वाचक";
  const tagged = raw.match(ANON_PATTERN);
  if (tagged?.[1]?.trim()) return tagged[1].trim();
  // Plain e-mail address (legacy data): show the local part.
  if (!raw.includes(" ") && raw.includes("@")) {
    const local = raw.slice(0, raw.indexOf("@")).trim();
    if (local) return local;
  }
  return raw.slice(0, REVIEWER_NAME_MAX);
}
