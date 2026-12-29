import { notFound } from "next/navigation";
import { Libre_Baskerville, Noto_Serif_Devanagari } from "next/font/google";
import { Navbar, Footer } from "@/components/layout";
import { getPublicBookById, getPublicBooks, getPublicBookRatingSummary } from "@/lib/books/public";
import { mapDbBookToVolume } from "@/lib/book-mapper";
import { buildAuthorCollections } from "@/lib/authors";
import { BookDetailView, type BookDetailAuthor } from "@/components/catalogue/book-detail-view";
import type { BookVolume } from "@/lib/book-api";
import "./book-detail.css";

const serifLatin = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-gr-latin",
  display: "swap",
});

const serifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-gr-deva",
  display: "swap",
});

function pickRelated(book: BookVolume, all: BookVolume[], authorBooks: BookVolume[]): BookVolume[] {
  const seen = new Set<string>([book.id]);
  const out: BookVolume[] = [];

  const push = (candidate: BookVolume) => {
    if (!candidate?.id || seen.has(candidate.id) || out.length >= 10) return;
    seen.add(candidate.id);
    out.push(candidate);
  };

  // 1. Same category, best rated first.
  [...all]
    .filter((b) => b.category === book.category)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .forEach(push);

  // 2. Other books by the same author.
  authorBooks.forEach(push);

  // 3. Rest of the catalogue, best rated first.
  [...all].sort((a, b) => (b.rating || 0) - (a.rating || 0)).forEach(push);

  return out;
}

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Layout already runs notFound() for unknown ids, but fetch here too: the
  // request is deduped by Next's fetch cache.
  const row = await getPublicBookById(slug);
  if (!row) notFound();

  const book = mapDbBookToVolume(row);

  const [allRows, ratingSummary] = await Promise.all([
    getPublicBooks({ limit: 100 }),
    getPublicBookRatingSummary(book.id),
  ]);

  const allVolumes = allRows.map((b, idx) => mapDbBookToVolume(b, idx));
  if (!allVolumes.some((b) => b.id === book.id)) allVolumes.unshift(book);

  // The author record (photo, bio, slug, categories) comes from the same
  // curated collection layer that powers /catalogue?filter=authors, so
  // aliases such as "वि. वा. शिरवाडकर (कुसुमाग्रज)" resolve consistently.
  const collections = buildAuthorCollections(allVolumes);
  const collection =
    collections.find((c) => c.books.some((b) => b.id === book.id)) ??
    collections.find((c) => c.slug === book.author) ??
    null;

  const author: BookDetailAuthor = collection
    ? {
        slug: collection.slug,
        name: collection.name,
        photo: collection.photo,
        photoCredit: collection.photoCredit,
        period: collection.period,
        genres: collection.genres,
        bio: collection.bio,
        accent: collection.accent,
        bookCount: collection.books.length,
        isFallback: collection.isFallback,
      }
    : {
        slug: book.id,
        name: { mr: book.author, hi: book.author, en: book.authorEn || book.author },
        accent: ["#4A0A16", "#8A1A2A"],
        bookCount: 1,
        isFallback: true,
      };

  const authorBooks = collection ? collection.books : [book];
  const relatedBooks = pickRelated(book, allVolumes, authorBooks);

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className={`${serifLatin.variable} ${serifDevanagari.variable} min-h-screen bg-[#FFFFFF] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]`}
      >
        <BookDetailView
          key={book.id}
          book={book}
          author={author}
          relatedBooks={relatedBooks}
          initialReviews={ratingSummary.reviews}
          initialRatingsCount={ratingSummary.ratingsCount}
          initialAverageRating={ratingSummary.averageRating}
          hasDescription={Boolean(row.description?.trim())}
          availability={row.availability}
        />
      </main>
      <Footer />
    </>
  );
}
