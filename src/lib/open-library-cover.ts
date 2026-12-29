import { authorEnFor, titleEnFor } from "@/lib/book-titles";

/**
 * Free cover lookup via the Open Library API (no API key, no downloaded files).
 *
 * Returns a direct `https://covers.openlibrary.org/...` URL so covers load
 * straight from Open Library instead of Supabase Storage or generated images.
 *
 * NOTE: Google Books unauthenticated API is intentionally excluded because it
 * frequently responds with HTTP 429 (daily quota exhausted).
 */

export interface CoverLookupInput {
  isbn?: string | null;
  title?: string | null;
  titleMarathi?: string | null;
  author?: string | null;
}

interface OpenLibrarySearchDoc {
  title?: string;
  author_name?: string[];
  cover_i?: number;
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "of",
  "a",
  "an",
  "in",
  "by",
  "for",
  "to",
  "on",
  "dr",
  "prof",
  "sant",
  "mahakavi",
  "adyakavi",
  "munshi",
  "guruji",
]);

function normalizeWords(value: string): string[] {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function titlesMatch(expected: string, actual: string): boolean {
  const exp = normalizeWords(expected);
  const act = normalizeWords(actual);
  if (exp.length === 0 || act.length === 0) return false;
  // Require at least the primary word from the expected title to appear,
  // allowing slight transliteration variants (e.g. "Mrityunjaya" vs "Mrityunjay").
  return exp.some((ew) =>
    act.some((aw) => aw === ew || aw.startsWith(ew.slice(0, 5)) || ew.startsWith(aw.slice(0, 5)))
  );
}

function authorsMatch(expected: string, actualList: string[]): boolean {
  const exp = normalizeWords(expected);
  if (exp.length === 0) return true;
  if (actualList.length === 0) return false;

  // Match on surname/last meaningful token first, or any 4+ char prefix token.
  const surname = exp[exp.length - 1];
  return actualList.some((raw) => {
    const act = normalizeWords(raw);
    if (act.length === 0) return false;
    return act.some(
      (aw) =>
        aw === surname ||
        (surname.length >= 4 && (aw.startsWith(surname.slice(0, 4)) || surname.startsWith(aw.slice(0, 4))))
    );
  });
}

export async function fetchOpenLibraryCoverByISBN(isbn: string): Promise<string | null> {
  const cleaned = isbn.replace(/[^0-9Xx]/g, "");
  if (cleaned.length < 10) return null;

  try {
    const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${encodeURIComponent(cleaned)}&format=json&jscmd=data`;
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    const json = (await res.json()) as Record<string, { cover?: { large?: string; medium?: string } }>;
    const entry = json[`ISBN:${cleaned}`];
    return entry?.cover?.large ?? entry?.cover?.medium ?? null;
  } catch {
    return null;
  }
}

export async function fetchOpenLibraryCoverByQuery(
  title: string,
  author?: string | null
): Promise<string | null> {
  const romanTitle = titleEnFor(title) || title;
  const romanAuthor = author ? authorEnFor(author) || author : "";
  const hasLatinTitle = /[a-z]/i.test(romanTitle);
  const query = [romanTitle, romanAuthor].filter(Boolean).join(" ").trim();
  if (!query) return null;

  try {
    const url =
      `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}` +
      `&limit=8&fields=title,author_name,cover_i`;
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return null;

    const data = (await res.json()) as { docs?: OpenLibrarySearchDoc[] };
    const docs = (data.docs ?? []).filter((d) => typeof d.cover_i === "number" && d.cover_i > 0);
    if (docs.length === 0) return null;

    const exact = docs.find((doc) => {
      if (!doc.title) return false;
      const titleOk = hasLatinTitle ? titlesMatch(romanTitle, doc.title) : true;
      const authorOk = romanAuthor ? authorsMatch(romanAuthor, doc.author_name ?? []) : true;
      return titleOk && authorOk;
    });

    if (exact?.cover_i) {
      return `https://covers.openlibrary.org/b/id/${exact.cover_i}-L.jpg`;
    }

    // Fallback: retry with title-only query (helpful for Marathi pen names like "Sane Guruji"
    // that Open Library indexes under "Pandurang Sane").
    if (romanAuthor && hasLatinTitle) {
      const titleUrl =
        `https://openlibrary.org/search.json?q=${encodeURIComponent(romanTitle)}` +
        `&limit=8&fields=title,author_name,cover_i`;
      const res2 = await fetch(titleUrl, { next: { revalidate: 86400 } });
      if (!res2.ok) return null;
      const data2 = (await res2.json()) as { docs?: OpenLibrarySearchDoc[] };
      const docs2 = (data2.docs ?? []).filter((d) => typeof d.cover_i === "number" && d.cover_i > 0);
      const authorVerified = docs2.find(
        (doc) =>
          Boolean(doc.title) &&
          titlesMatch(romanTitle, doc.title!) &&
          authorsMatch(romanAuthor, doc.author_name ?? [])
      );
      if (authorVerified?.cover_i) {
        return `https://covers.openlibrary.org/b/id/${authorVerified.cover_i}-L.jpg`;
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Resolves a real cover URL directly from Open Library:
 *   1. Exact ISBN lookup
 *   2. Author-verified title search (using romanized Marathi names when available)
 */
export async function resolveFreeApiCoverUrl(input: CoverLookupInput): Promise<string | null> {
  if (input.isbn) {
    const byIsbn = await fetchOpenLibraryCoverByISBN(input.isbn);
    if (byIsbn) return byIsbn;
  }

  const title = (input.title || input.titleMarathi || "").trim();
  if (!title) return null;

  return fetchOpenLibraryCoverByQuery(title, input.author);
}
