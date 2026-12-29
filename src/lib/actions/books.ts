"use server";

import { headers } from "next/headers";
import { createAdminClient, createUntypedAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { logAction } from "./audit";
import { cleanReviewerName, encodeReviewerEmail } from "@/lib/review-identity";
import { getPublicBookRatingSummary } from "@/lib/books/public";
import {
  fetchOpenLibraryCoverByISBN,
  resolveFreeApiCoverUrl,
} from "@/lib/open-library-cover";
import type { Book, BookReviewEntry } from "@/types/database";

// ─── READ ─────────────────────────────────────────────────────

/**
 * Strip PostgREST filter syntax characters so a search term cannot inject
 * extra `.or()` clauses (commas/parens) or act as a wildcard (`%`, `*`).
 */
function sanitizeSearchTerm(raw: string): string {
  return raw
    .replace(/[(),%*\\"']/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

export async function getBooks({
  page = 1,
  pageSize = 20,
  search = "",
  category = "",
  language = "",
  availability = "",
  featured = false,
  archived = false,
}: {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  language?: string;
  availability?: string;
  featured?: boolean;
  archived?: boolean;
} = {}) {
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const safePageSize = Number.isFinite(pageSize)
    ? Math.min(Math.max(Math.floor(pageSize), 1), 100)
    : 20;
  const term = sanitizeSearchTerm(search || "");
  const supabase = (await createClient()) as any;
  let query = supabase
    .from("books")
    .select("*", { count: "exact" })
    .eq("is_archived", archived)
    .order("created_at", { ascending: false })
    .range((safePage - 1) * safePageSize, safePage * safePageSize - 1);

  if (term) {
    query = query.or(
      `title.ilike.%${term}%,author.ilike.%${term}%,isbn.ilike.%${term}%`
    );
  }
  if (category) query = query.eq("category", category);
  if (language) query = query.eq("language", language);
  if (availability) query = query.eq("availability", availability);
  if (featured) query = query.eq("is_featured", true);

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);
  return { books: data ?? [], total: count ?? 0 };
}

/** Admin listing (service role; includes archived rows). */
export async function getBooksAdmin(search = ""): Promise<Book[]> {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  let query = supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);
  const q = sanitizeSearchTerm(search || "");
  if (q) {
    query = query.or(
      `title.ilike.%${q}%,title_marathi.ilike.%${q}%,author.ilike.%${q}%,isbn.ilike.%${q}%`
    );
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Book[];
}

export async function getAllBooks() {
  const supabase = (await createClient()) as any;
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("is_archived", false)
    .order("title");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getFeaturedBooks(limit = 8) {
  const supabase = (await createClient()) as any;
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("is_featured", true)
    .eq("is_archived", false)
    .order("rating", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getBookById(id: string) {
  const supabase = (await createClient()) as any;
  const { data, error } = await supabase
    .from("books")
    .select("*, book_ratings(*)")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// ─── CREATE ───────────────────────────────────────────────────

export async function createBook(input: Omit<Book, "id" | "created_at" | "updated_at">) {
  await requireAdmin();

  // Automatic cover: if the librarian did not upload one, query the free
  // Open Library API by ISBN and then by author-verified title search.
  // No image is downloaded or stored in Supabase Storage.
  const payload = { ...input };
  if (!payload.cover_url) {
    const resolved = await resolveFreeApiCoverUrl({
      isbn: payload.isbn,
      title: payload.title,
      titleMarathi: payload.title_marathi,
      author: payload.author,
    });
    if (resolved) payload.cover_url = resolved;
  }

  const supabase = createAdminClient() as any;
  const { data, error } = await supabase
    .from("books")
    .insert(payload)
    .select()
    .single();
  if (error) throw new Error(error.message);
  const row = data as any;
  await logAction("create", "book", row.id, row.title);
  return row as Book;
}

// ─── UPDATE ───────────────────────────────────────────────────

export async function updateBook(id: string, input: Partial<Book>) {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  const { data, error } = await supabase
    .from("books")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  const row = data as any;
  await logAction("update", "book", id, row.title);
  return row as Book;
}

export async function toggleBookFeatured(id: string, featured: boolean) {
  return updateBook(id, { is_featured: featured });
}

export async function updateBookAvailability(id: string, availability: Book["availability"]) {
  return updateBook(id, { availability });
}

// ─── DELETE / ARCHIVE ─────────────────────────────────────────

export async function archiveBook(id: string) {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  const { data, error } = await supabase
    .from("books")
    .update({ is_archived: true })
    .eq("id", id)
    .select("title")
    .single();
  if (error) throw new Error(error.message);
  const row = data as any;
  await logAction("archive", "book", id, row.title);
}

export async function restoreBook(id: string) {
  return updateBook(id, { is_archived: false });
}

export async function deleteBook(id: string) {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  const book = await supabase.from("books").select("title").eq("id", id).single();
  const { error } = await supabase.from("books").delete().eq("id", id);
  if (error) throw new Error(error.message);
  const bookData = book.data as any;
  await logAction("delete", "book", id, bookData?.title ?? id);
}

// ─── BULK IMPORT ──────────────────────────────────────────────

export async function bulkImportBooks(rows: Omit<Book, "id" | "created_at" | "updated_at">[]) {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  const BATCH_SIZE = 500;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase
      .from("books")
      .upsert(batch, { onConflict: "isbn", ignoreDuplicates: false });
    if (error) throw new Error(`Batch ${i / BATCH_SIZE + 1} failed: ${error.message}`);
    inserted += batch.length;
  }

  await logAction("bulk_import", "book", undefined, `${inserted} books imported`);
  return { inserted };
}

// ─── FETCH COVER FROM OPEN LIBRARY ───────────────────────────

export async function fetchBookCoverByISBN(isbn: string): Promise<string | null> {
  return fetchOpenLibraryCoverByISBN(isbn);
}

// ─── BOOK REVIEWS & RATINGS ───────────────────────────────────
// Reader reviews live in `book_ratings` (see src/lib/review-identity.ts for why
// the display name is stored in the `user_email` column).

export async function getBookReviews(bookId: string): Promise<BookReviewEntry[]> {
  const summary = await getPublicBookRatingSummary(bookId);
  return summary.reviews;
}

// Per-instance in-memory rate limit for anonymous reader reviews.
const reviewBuckets = new Map<string, { count: number; resetAt: number }>();
const REVIEW_WINDOW_MS = 10 * 60 * 1000;
const MAX_REVIEWS_PER_WINDOW = 5;

async function allowReviewRequest(): Promise<boolean> {
  try {
    const h = await headers();
    const ip =
      (h.get("x-forwarded-for") || "").split(",")[0].trim() ||
      h.get("x-real-ip") ||
      "unknown";
    const now = Date.now();
    if (reviewBuckets.size > 5000) {
      for (const [key, entry] of reviewBuckets) {
        if (entry.resetAt <= now) reviewBuckets.delete(key);
      }
    }
    const bucket = reviewBuckets.get(ip);
    if (!bucket || bucket.resetAt <= now) {
      reviewBuckets.set(ip, { count: 1, resetAt: now + REVIEW_WINDOW_MS });
      return true;
    }
    if (bucket.count >= MAX_REVIEWS_PER_WINDOW) return false;
    bucket.count += 1;
    return true;
  } catch {
    return true;
  }
}

export async function createBookReview(review: {
  bookId: string;
  reviewerName: string;
  rating: number;
  comment: string;
}): Promise<
  { ok: true; review: BookReviewEntry } | { ok: false; error: string }
> {
  const bookId = String(review.bookId || "").trim();
  const reviewerName = cleanReviewerName(review.reviewerName || "");
  const rating = Math.round(Number(review.rating));
  const comment = (review.comment || "").normalize("NFC").trim().slice(0, 2000);

  if (!bookId) return { ok: false, error: "Missing book id" };
  if (!reviewerName) return { ok: false, error: "Please enter your name." };
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: "Please choose a star rating." };
  }
  if (comment.length < 2) {
    return { ok: false, error: "Please write a short review." };
  }
  if (!(await allowReviewRequest())) {
    return {
      ok: false,
      error: "Too many reviews submitted. Please try again in a few minutes.",
    };
  }

  try {
    // Service-role insert after validation so the public REST API doesn't need
    // an open INSERT policy on book_ratings.
    const supabase = createUntypedAdminClient() as any;
    const { data, error } = await supabase
      .from("book_ratings")
      .insert([
        {
          book_id: bookId,
          user_email: encodeReviewerEmail(reviewerName),
          rating_score: rating,
          review_text: comment,
        },
      ])
      .select("id, rating_score, review_text, created_at")
      .single();

    if (error) {
      console.error("Failed to create review in Supabase:", error.message);
      return { ok: false, error: "Could not save the review. Please try again." };
    }

    return {
      ok: true,
      review: {
        id: data.id,
        reviewer_name: reviewerName,
        rating,
        comment,
        created_at: data.created_at,
      },
    };
  } catch (err) {
    console.error("Failed to create review:", err);
    return { ok: false, error: "Could not save the review. Please try again." };
  }
}
