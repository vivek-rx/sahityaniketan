import "server-only";
import type { Book, BookRating, BookReviewEntry } from "@/types/database";
import { parseReviewerName } from "@/lib/review-identity";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const BOOK_FIELDS = [
  "id",
  "title",
  "title_marathi",
  "author",
  "isbn",
  "language",
  "category",
  "shelf_number",
  "publication_year",
  "publisher",
  "description",
  "cover_url",
  "availability",
  "is_featured",
  "is_archived",
  "rating",
  "total_ratings",
  "borrow_count",
  "created_at",
  "updated_at",
].join(",");

function isConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

function headers(): HeadersInit {
  return {
    apikey: SUPABASE_KEY!,
    Authorization: `Bearer ${SUPABASE_KEY}`,
  };
}

/**
 * Public, cookie-free read used by the cover endpoint, book detail metadata and
 * the single-book API. Books are publicly readable under RLS, so the anon key
 * is enough — no service-role secret is needed for rendering.
 */
export async function getPublicBookById(id: string): Promise<Book | null> {
  if (!isConfigured() || !id) return null;

  const url = `${SUPABASE_URL}/rest/v1/books?id=eq.${encodeURIComponent(id)}&select=${BOOK_FIELDS}&limit=1`;

  try {
    const res = await fetch(url, {
      headers: headers(),
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;

    const rows = (await res.json()) as Book[];
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  } catch {
    return null;
  }
}

export interface PublicBookRatingSummary {
  /** Reviews with actual text, newest first. */
  reviews: BookReviewEntry[];
  /** Every rating row for the book, including rating-only rows. */
  ratingsCount: number;
  /** Mean of rating_score across rows (0 when there are none). */
  averageRating: number;
}

/**
 * Reader ratings + reviews for one book, read straight from the public
 * `book_ratings` table (RLS allows anonymous SELECT). Uses no cookies so the
 * detail page can render reviews on the server. `no-store` keeps a freshly
 * posted review visible immediately after a reload.
 */
export async function getPublicBookRatingSummary(
  bookId: string
): Promise<PublicBookRatingSummary> {
  const empty: PublicBookRatingSummary = {
    reviews: [],
    ratingsCount: 0,
    averageRating: 0,
  };
  if (!isConfigured() || !bookId) return empty;

  const url =
    `${SUPABASE_URL}/rest/v1/book_ratings?book_id=eq.${encodeURIComponent(bookId)}` +
    `&select=id,book_id,user_email,rating_score,review_text,created_at` +
    `&order=created_at.desc&limit=100`;

  try {
    const res = await fetch(url, { headers: headers(), cache: "no-store" });
    if (!res.ok) return empty;

    const rows = (await res.json()) as BookRating[];
    if (!Array.isArray(rows)) return empty;

    let sum = 0;
    let rated = 0;
    const reviews: BookReviewEntry[] = [];

    for (const row of rows) {
      const score = Number(row.rating_score);
      if (Number.isFinite(score) && score >= 1 && score <= 5) {
        sum += score;
        rated += 1;
      }
      const comment = (row.review_text || "").normalize("NFC").trim();
      if (!comment) continue;
      reviews.push({
        id: row.id,
        reviewer_name: parseReviewerName(row.user_email),
        rating: Number.isFinite(score) ? Math.round(score) : 0,
        comment,
        created_at: row.created_at,
      });
    }

    return {
      reviews,
      ratingsCount: rated,
      averageRating: rated > 0 ? sum / rated : 0,
    };
  } catch {
    return empty;
  }
}

export async function getPublicBooks(options?: {
  limit?: number;
  featured?: boolean;
}): Promise<Book[]> {
  if (!isConfigured()) return [];

  const limit = Math.min(Math.max(options?.limit ?? 24, 1), 100);
  const featured = options?.featured ? "&is_featured=eq.true" : "";
  const url =
    `${SUPABASE_URL}/rest/v1/books?select=${BOOK_FIELDS}` +
    `&is_archived=eq.false${featured}&order=created_at.desc&limit=${limit}`;

  try {
    const res = await fetch(url, {
      headers: headers(),
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as Book[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}