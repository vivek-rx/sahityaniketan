"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  Feather,
  Globe,
  Info,
  Library,
  PenLine,
  Quote,
  Search,
  Share2,
  Star,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import type { BookVolume } from "@/lib/book-api";
import {
  authorInitial,
  buildAuthorCollections,
  canonAuthorKey,
  type AuthorCollection,
  type AuthorProfile,
} from "@/lib/authors";
import type { Language } from "@/lib/translations";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Constants & small helpers                                          */
/* ------------------------------------------------------------------ */

const AUTHOR_INDEX_HREF = "/catalogue?filter=authors";
const FOLLOW_STORAGE_KEY = "sn_followed_authors";
const AUTHOR_CACHE_TTL = 5 * 60 * 1000;
const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

interface AuthorsCache {
  books: BookVolume[];
  at: number;
}

/** Small module-level cache so switching between authors feels instant. */
let authorsBooksCache: AuthorsCache | null = null;

function tr(language: Language, mr: string, hi: string, en: string): string {
  return language === "en" ? en : language === "hi" ? hi : mr;
}

function formatDigits(value: number | string, language: Language): string {
  const text = String(value);
  if (language === "en") return text;
  return text.replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)]);
}

function formatBookCount(count: number, language: Language): string {
  if (language === "en") return `${count} ${count === 1 ? "book" : "books"}`;
  const n = formatDigits(count, language);
  if (language === "hi") return `${n} ${count === 1 ? "पुस्तक" : "पुस्तकें"}`;
  return `${n} ${count === 1 ? "पुस्तक" : "पुस्तके"}`;
}

function formatCategoryCount(count: number, language: Language): string {
  if (language === "en") return `${count} ${count === 1 ? "genre" : "genres"}`;
  const n = formatDigits(count, language);
  if (language === "hi") return `${n} ${count === 1 ? "श्रेणी" : "श्रेणियाँ"}`;
  return `${n} ${count === 1 ? "श्रेणी" : "श्रेणी"}`;
}

function formatRating(value: number, language: Language): string {
  return formatDigits(value.toFixed(1), language);
}

function authorHref(slug: string): string {
  return `${AUTHOR_INDEX_HREF}&author=${encodeURIComponent(slug)}`;
}

function bookTitle(book: BookVolume, language: Language): string {
  if (language === "en") return book.titleEn || book.title;
  return book.titleMarathi || book.title;
}

function bookCategory(book: BookVolume, language: Language): string {
  if (language === "en") return book.categoryEn || book.category;
  return book.category || book.categoryEn || "";
}

function bookYear(book: BookVolume, language: Language): string {
  if (book.year === undefined || book.year === null) return "";
  const text = String(book.year).trim();
  if (!text || text === "0") return "";
  return formatDigits(text, language);
}

function bookTitleLang(book: BookVolume, language: Language): string {
  if (language === "en") return "en";
  if (book.language === "hi") return "hi";
  if (book.language === "sa") return "sa";
  return "mr";
}

const LANGUAGE_NAMES: Record<string, { mr: string; hi: string; en: string }> = {
  mr: { mr: "मराठी", hi: "मराठी", en: "Marathi" },
  hi: { mr: "हिन्दी", hi: "हिन्दी", en: "Hindi" },
  sa: { mr: "संस्कृत", hi: "संस्कृत", en: "Sanskrit" },
  en: { mr: "इंग्रजी", hi: "अंग्रेज़ी", en: "English" },
  other: { mr: "इतर", hi: "अन्य", en: "Other" },
};

function languageName(code: string, language: Language): string {
  return LANGUAGE_NAMES[code]?.[language] ?? code;
}

/** Category label shown for filter chips, respecting the active language. */
function groupLabel(
  group: { category: string; categoryEn?: string },
  language: Language
): string {
  return language === "en" ? group.categoryEn || group.category : group.category;
}

/* ------------------------------------------------------------------ */
/*  Small shared visual pieces                                         */
/* ------------------------------------------------------------------ */

function BookCover({
  book,
  language,
  sizes,
  priority = false,
}: {
  book: BookVolume;
  language: Language;
  sizes: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = book.coverImage?.trim();
  const title = bookTitle(book, language);

  if (src && !failed) {
    return (
      <Image
        src={src}
        alt={title}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-top"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#800020] via-[#6B0F1A] to-[#3E0A12] p-2 text-center text-white">
      <BookOpen className="h-4 w-4 text-[#E5B869]" aria-hidden="true" />
      <span
        lang={bookTitleLang(book, language)}
        className="line-clamp-3 font-marathi-heading text-[9px] font-bold leading-snug text-white/95"
      >
        {title}
      </span>
    </div>
  );
}

function AuthorAvatar({
  photo,
  initialName,
  alt,
  priority = false,
  sizes,
  className,
  archivalTone = false,
}: {
  photo?: string;
  accent?: [string, string];
  initialName: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  className?: string;
  archivalTone?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden rounded-xl border border-[#DFD2BC] bg-[#EFE8DC] dark:border-[#3A282E] dark:bg-[#23181C]",
        className
      )}
    >
      {photo ? (
        <Image
          src={photo}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn(
            "object-cover object-top transition-[filter,transform] duration-500 ease-out group-hover:scale-[1.035]",
            archivalTone &&
              "grayscale-[0.58] sepia-[0.15] contrast-[1.04] brightness-[0.98] mix-blend-multiply group-hover:grayscale-0 group-hover:sepia-0 dark:mix-blend-normal dark:grayscale-[0.25] dark:brightness-95"
          )}
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F3ECE1] via-[#EAE0D0] to-[#E1D4BE] [container-type:inline-size] dark:from-[#2C1A20] dark:via-[#221419] dark:to-[#190F12]"
        >
          <span className="select-none font-marathi-heading text-[38cqw] font-bold leading-none text-[#6E1220] dark:text-[#E5B869]">
            {authorInitial(initialName)}
          </span>
        </div>
      )}
    </div>
  );
}

function FollowButton({
  following,
  onClick,
  language,
  className,
}: {
  following: boolean;
  onClick: () => void;
  language: Language;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={following}
      className={cn(
        "inline-flex min-h-11 min-w-[9.5rem] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-[background-color,border-color,color,transform] duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40",
        following
          ? "border border-white/50 bg-white/10 text-white hover:bg-white/20"
          : // Not `bg-white`: globals.css remaps `.bg-white` to the dark surface
            // in dark mode, which would turn this hero pill dark. A warm off-white
            // hex keeps the primary pill crisp in both themes.
            "border border-white bg-[#FBF5EC] text-[#3A0A10] shadow-lg hover:bg-[#F0E4D4]",
        className
      )}
    >
      {following ? (
        <UserCheck className="h-4 w-4" aria-hidden="true" />
      ) : (
        <UserPlus className="h-4 w-4" aria-hidden="true" />
      )}
      <span>
        {following
          ? tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")
          : tr(language, "फॉलो करा", "फ़ॉलो करें", "Follow")}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Author index (browse grid)                                         */
/* ------------------------------------------------------------------ */

function AuthorCard({
  author,
  language,
  isFollowed,
  onOpenAuthorClick,
}: {
  author: AuthorCollection;
  language: Language;
  isFollowed: boolean;
  onOpenAuthorClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const displayName = author.name[language];
  const genreLabel = author.groups[0] ? groupLabel(author.groups[0], language) : "";

  return (
    <Link
      href={authorHref(author.slug)}
      scroll={false}
      onClick={onOpenAuthorClick}
      aria-label={`${displayName} — ${formatBookCount(author.books.length, language)}`}
      className="group flex h-full flex-col rounded-xl text-left outline-none transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-4 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
    >
      <div className="relative aspect-[4/5] w-full">
        <AuthorAvatar
          photo={author.photo}
          initialName={displayName}
          alt={displayName}
          archivalTone
          sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 45vw"
        />
        {isFollowed && (
          <span
            title={tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")}
            className="absolute bottom-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#800020] text-white shadow-md ring-2 ring-[#FAF6EE] dark:bg-[#E5B869] dark:text-[#18080A] dark:ring-[#120B0D]"
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="mt-3.5 flex w-full flex-col">
        <h3
          lang={language}
          className="line-clamp-2 font-marathi-heading text-[16px] font-bold leading-[1.3] text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]"
        >
          {displayName}
        </h3>
        <p className="mt-1 inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12.5px] font-medium text-[#6B5D51] dark:text-[#B8A699]">
          <span>{formatBookCount(author.books.length, language)}</span>
          {author.avgRating > 0 && (
            <>
              <span aria-hidden="true" className="text-[#C8B9A6] dark:text-[#523E44]">
                ·
              </span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#8C6508] dark:text-[#E5B869]">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                {formatRating(author.avgRating, language)}
              </span>
            </>
          )}
        </p>
        {genreLabel && (
          <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[#8A7868] dark:text-[#9E8B7E]">
            {genreLabel}
          </p>
        )}
      </div>
    </Link>
  );
}

/** Refined index row for authors whose archival portrait is not yet available (zero giant empty beige boxes). */
function AuthorIndexRow({
  author,
  language,
  isFollowed,
  onOpenAuthorClick,
}: {
  author: AuthorCollection;
  language: Language;
  isFollowed: boolean;
  onOpenAuthorClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const displayName = author.name[language];
  const primaryGenre = author.groups[0] ? groupLabel(author.groups[0], language) : "";

  return (
    <Link
      href={authorHref(author.slug)}
      scroll={false}
      onClick={onOpenAuthorClick}
      aria-label={`${displayName} — ${formatBookCount(author.books.length, language)}`}
      className="group flex items-center gap-4 border-b border-[#E5DAC6] px-2 py-4 transition-colors hover:bg-[#F3ECE0]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#800020] dark:border-[#2C1E23] dark:hover:bg-[#1E1418] dark:focus-visible:ring-[#E5B869]"
    >
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D9CCB5] bg-[#FFFCF6] font-marathi-heading text-lg font-bold text-[#800020] transition-colors group-hover:border-[#800020] group-hover:bg-[#800020] group-hover:text-white dark:border-[#3A282E] dark:bg-[#1C1216] dark:text-[#E5B869] dark:group-hover:border-[#E5B869] dark:group-hover:bg-[#E5B869] dark:group-hover:text-[#18080A]"
      >
        {authorInitial(displayName)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3
            lang={language}
            className="truncate font-marathi-heading text-[17px] font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]"
          >
            {displayName}
          </h3>
          {isFollowed && (
            <UserCheck
              className="h-3.5 w-3.5 shrink-0 text-[#800020] dark:text-[#E5B869]"
              aria-hidden="true"
            />
          )}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12.5px] font-medium text-[#6B5D51] dark:text-[#B8A699]">
          <span>{formatBookCount(author.books.length, language)}</span>
          {primaryGenre && (
            <>
              <span aria-hidden="true" className="text-[#C8B9A6] dark:text-[#523E44]">
                ·
              </span>
              <span className="truncate">{primaryGenre}</span>
            </>
          )}
          {author.avgRating > 0 && (
            <>
              <span aria-hidden="true" className="text-[#C8B9A6] dark:text-[#523E44]">
                ·
              </span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#8C6508] dark:text-[#E5B869]">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                {formatRating(author.avgRating, language)}
              </span>
            </>
          )}
        </p>
      </div>

      <ArrowRight
        className="h-4 w-4 shrink-0 text-[#A89682] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#800020] dark:text-[#6E5C62] dark:group-hover:text-[#E5B869]"
        aria-hidden="true"
      />
    </Link>
  );
}

interface AuthorIndexProps {
  collections: AuthorCollection[];
  filtered: AuthorCollection[];
  language: Language;
  followed: string[];
  followedCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  followingOnly: boolean;
  onFollowingOnlyChange: (value: boolean) => void;
  hasUnknownAuthor: boolean;
  onOpenAuthorClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function AuthorIndex({
  collections,
  filtered,
  language,
  followed,
  followedCount,
  query,
  onQueryChange,
  followingOnly,
  onFollowingOnlyChange,
  hasUnknownAuthor,
  onOpenAuthorClick,
}: AuthorIndexProps) {
  const totalBooks = useMemo(
    () => collections.reduce((sum, author) => sum + author.books.length, 0),
    [collections]
  );
  const hasActiveFilter = Boolean(query.trim()) || followingOnly;

  const withPhotos = useMemo(() => filtered.filter((a) => Boolean(a.photo)), [filtered]);
  const withoutPhotos = useMemo(() => filtered.filter((a) => !a.photo), [filtered]);
  const headingFont = language === "en" ? "font-serif" : "font-marathi-heading";

  return (
    <div>
      {hasUnknownAuthor && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            {tr(
              language,
              "निवडलेला लेखक सापडला नाही. खालील यादीतून लेखक निवडा.",
              "चयनित लेखक नहीं मिला। नीचे दी गई सूची से लेखक चुनें।",
              "We couldn't find that author. Pick a writer from the list below."
            )}
          </span>
          <Link
            href={AUTHOR_INDEX_HREF}
            scroll={false}
            className="inline-flex items-center gap-1 font-bold underline underline-offset-2 hover:no-underline"
          >
            {tr(language, "यादी रीसेट करा", "सूची रीसेट करें", "Reset list")}
          </Link>
        </div>
      )}

      {/* Open, unboxed editorial masthead — matches /news, /gallery, /people */}
      <header className="border-b border-[#E2D6C1] pb-8 dark:border-[#2C1E23]">
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D6C1] bg-[#FFFCF6] px-3.5 py-1.5 text-xs font-semibold text-[#5C4E42] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#C4B4A6] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{tr(language, "ग्रंथसूची", "ग्रन्थ सूची", "Catalogue")}</span>
        </Link>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p
              className={cn(
                "text-xs font-bold text-[#800020] dark:text-[#E5B869] sm:text-sm",
                language === "en" ? "uppercase tracking-[0.08em]" : "tracking-normal"
              )}
            >
              {tr(language, "साहित्यिक व ग्रंथकार", "साहित्यकार एवं रचनाकार", "Authors & Literary Voices")}
            </p>
            <h1
              className={cn(
                headingFont,
                "mt-2 text-3xl font-bold leading-[1.2] text-[#1E1915] dark:text-[#FAF2E8] sm:text-5xl"
              )}
              style={{ textWrap: "balance" }}
            >
              {tr(language, "लेखक व साहित्यिक", "लेखक एवं साहित्यकार", "Writers in Our Stacks")}
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-[1.72] text-[#5C4E42] dark:text-[#C4B4A6] sm:text-base">
              {tr(
                language,
                "कोणत्याही साहित्यिकाची निवड करा — त्यांचा परिचय, लोकप्रिय कृती आणि ग्रंथालयातील सर्व उपलब्ध पुस्तके एकाच पानावर पहा.",
                "किसी भी साहित्यकार को चुनें — उनका परिचय, लोकप्रिय कृतियाँ और पुस्तकालय की सभी उपलब्ध पुस्तकें एक ही पृष्ठ पर देखें।",
                "Select any writer to read their biography, popular titles, and complete works held in Sahitya Niketan."
              )}
            </p>
          </div>

          <dl className="flex shrink-0 items-center gap-6 border-l-2 border-[#800020] pl-5 dark:border-[#E5B869]">
            <div>
              <dt className="text-[11px] font-bold text-[#7A6858] dark:text-[#B8A699]">
                {tr(language, "एकूण लेखक", "कुल लेखक", "Authors")}
              </dt>
              <dd className={cn(headingFont, "mt-0.5 text-3xl font-bold leading-none tabular-nums text-[#800020] dark:text-[#E5B869]")}>
                {formatDigits(collections.length, language)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold text-[#7A6858] dark:text-[#B8A699]">
                {tr(language, "नोंदणीकृत पुस्तके", "दर्ज पुस्तकें", "Books")}
              </dt>
              <dd className={cn(headingFont, "mt-0.5 text-3xl font-bold leading-none tabular-nums text-[#1E1915] dark:text-[#FAF2E8]")}>
                {formatDigits(totalBooks, language)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Calm inline filter bar */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <label htmlFor="author-search" className="sr-only">
              {tr(language, "लेखकाचे नाव शोधा", "लेखक का नाम खोजें", "Search authors")}
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7868] dark:text-[#9E8B7E]"
              aria-hidden="true"
            />
            <input
              id="author-search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={tr(language, "लेखकाचे नाव शोधा…", "लेखक का नाम खोजें…", "Search authors…")}
              dir="auto"
              autoComplete="off"
              className="h-11 w-full rounded-full border border-[#DFD2BC] bg-[#FFFCF6] pl-11 pr-10 text-sm text-[#1E1915] outline-none transition-[border-color,box-shadow] placeholder:text-[#9A8B7C] focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15 dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#FAF2E8] dark:placeholder:text-[#7D6C71] dark:focus:border-[#E5B869] dark:focus:ring-[#E5B869]/15 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label={tr(language, "शोध साफ करा", "खोज साफ़ करें", "Clear search")}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#7A6858] transition-colors hover:bg-[#EFE8DC] hover:text-[#1E1915] dark:hover:bg-[#2A1D22] dark:hover:text-[#FAF2E8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={followingOnly}
              onClick={() => onFollowingOnlyChange(!followingOnly)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]",
                followingOnly
                  ? "border-[#800020] bg-[#800020] text-white hover:bg-[#66001A] dark:border-[#E5B869] dark:bg-[#E5B869] dark:text-[#18080A] dark:hover:bg-[#D9A94F]"
                  : "border-[#DFD2BC] bg-[#FFFCF6] text-[#4A3E34] hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#D5C2B4] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
              )}
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums",
                  followingOnly
                    ? "bg-white/20"
                    : "bg-[#EFE8DC] text-[#5C4E42] dark:bg-[#2A1D22] dark:text-[#C4B4A6]"
                )}
              >
                {formatDigits(followedCount, language)}
              </span>
            </button>

            <p role="status" className="text-xs font-semibold text-[#7A6858] dark:text-[#B8A699]">
              {hasActiveFilter
                ? tr(
                    language,
                    `${formatDigits(filtered.length, language)} / ${formatDigits(collections.length, language)} लेखक`,
                    `${formatDigits(filtered.length, language)} / ${formatDigits(collections.length, language)} लेखक`,
                    `${filtered.length} of ${collections.length} authors`
                  )
                : tr(
                    language,
                    `${formatDigits(collections.length, language)} लेखक`,
                    `${formatDigits(collections.length, language)} लेखक`,
                    `${collections.length} authors`
                  )}
            </p>
          </div>
        </div>
      </header>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#DFD2BC] bg-[#FFFCF6]/70 px-6 py-16 text-center dark:border-[#332228] dark:bg-[#1A1215]/70">
          <Search className="mx-auto h-8 w-8 text-[#B8A699] dark:text-[#5E4D52]" aria-hidden="true" />
          <h2 className="mt-3 text-balance font-marathi-heading text-xl font-bold text-[#1E1915] dark:text-[#FAF2E8]">
            {followingOnly && followedCount === 0
              ? tr(language, "अजून कोणताही लेखक फॉलो केलेला नाही", "अभी तक कोई लेखक फ़ॉलो नहीं किया", "No followed authors yet")
              : tr(language, "एकही लेखक सापडला नाही", "कोई लेखक नहीं मिला", "No authors found")}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#6B5D51] dark:text-[#B8A699]">
            {followingOnly && followedCount === 0
              ? tr(
                  language,
                  "कोणत्याही लेखकाच्या पानावर ‘फॉलो करा’ दाबा; त्यानंतर त्यांची यादी येथे दिसेल.",
                  "किसी लेखक के पृष्ठ पर ‘फ़ॉलो करें’ दबाएँ; उसके बाद उनकी सूची यहाँ दिखेगी।",
                  "Open an author page and press Follow — their collection will show up here."
                )
              : tr(
                  language,
                  "वेगळे नाव किंवा शब्द शोधून पहा.",
                  "कोई दूसरा नाम या शब्द खोजकर देखें।",
                  "Try a different name or spelling."
                )}
          </p>
          <button
            type="button"
            onClick={() => {
              onQueryChange("");
              onFollowingOnlyChange(false);
            }}
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#800020] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#66001A] dark:bg-[#E5B869] dark:text-[#18080A] dark:hover:bg-[#D9A94F]"
          >
            {tr(language, "सर्व लेखक दाखवा", "सभी लेखक दिखाएँ", "Show all authors")}
          </button>
        </div>
      ) : (
        <div className="space-y-14 pt-10">
          {/* Section 1: Museum Portrait Gallery (all photographed authors in balanced rows of 5) */}
          {withPhotos.length > 0 && (
            <section aria-labelledby="authors-portraits-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8C9B0] pb-2.5 dark:border-[#3A282E]">
                <h2
                  id="authors-portraits-heading"
                  className={cn(
                    "flex items-center gap-2.5 font-marathi-body text-[17px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-lg",
                    language === "en" ? "uppercase tracking-[0.06em]" : "tracking-normal"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]"
                  />
                  <span>
                    {tr(language, "छायाचित्रांसह साहित्यिक", "चित्र सहित साहित्यकार", "Featured Portraits")}
                  </span>
                </h2>
                <span className="text-xs font-semibold text-[#7A6858] dark:text-[#B8A699]">
                  {formatDigits(withPhotos.length, language)}
                </span>
              </div>

              <ul
                role="list"
                className="mt-7 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-7"
              >
                {withPhotos.map((author) => (
                  <li key={author.slug}>
                    <AuthorCard
                      author={author}
                      language={language}
                      isFollowed={followed.includes(author.slug)}
                      onOpenAuthorClick={onOpenAuthorClick}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Section 2: Dignified Library Author Index Ledger (no giant empty monogram rectangles) */}
          {withoutPhotos.length > 0 && (
            <section aria-labelledby="authors-directory-heading">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8C9B0] pb-2.5 dark:border-[#3A282E]">
                <h2
                  id="authors-directory-heading"
                  className={cn(
                    "flex items-center gap-2.5 font-marathi-body text-[17px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-lg",
                    language === "en" ? "uppercase tracking-[0.06em]" : "tracking-normal"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]"
                  />
                  <span>
                    {tr(language, "इतर ग्रंथकार व संदर्भ लेखक", "अन्य लेखक एवं संदर्भ रचनाकार", "Complete Author Index")}
                  </span>
                </h2>
                <span className="text-xs font-semibold text-[#7A6858] dark:text-[#B8A699]">
                  {formatDigits(withoutPhotos.length, language)}
                </span>
              </div>

              <ul
                role="list"
                className="mt-2 grid grid-cols-1 gap-x-10 md:grid-cols-2"
              >
                {withoutPhotos.map((author) => (
                  <li key={author.slug}>
                    <AuthorIndexRow
                      author={author}
                      language={language}
                      isFollowed={followed.includes(author.slug)}
                      onOpenAuthorClick={onOpenAuthorClick}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Author detail (Spotify-artist-style page)                          */
/* ------------------------------------------------------------------ */

function FactRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#800020] dark:text-[#E5B869]"
        aria-hidden="true"
      />
      <dt className="w-28 shrink-0 font-semibold text-stone-500 dark:text-stone-400 sm:w-32">
        {label}
      </dt>
      <dd className="min-w-0 flex-1 font-semibold text-stone-800 dark:text-stone-200">
        {children}
      </dd>
    </div>
  );
}

interface AuthorDetailProps {
  author: AuthorCollection;
  allAuthors: AuthorCollection[];
  language: Language;
  isFollowed: boolean;
  onToggleFollow: () => void;
  onAnnounce: (message: string) => void;
  onBackClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  onOpenAuthorClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function AuthorDetail({
  author,
  allAuthors,
  language,
  isFollowed,
  onToggleFollow,
  onAnnounce,
  onBackClick,
  onOpenAuthorClick,
}: AuthorDetailProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [shareCopied, setShareCopied] = useState(false);
  const shareTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const displayName = author.name[language];
  const headingFont = language === "en" ? "font-serif" : "font-marathi-heading";

  const languagesLabel = author.languages
    .map((code) => languageName(code, language))
    .join(language === "en" ? ", " : " · ");

  const bioText = author.bio
    ? author.bio[language]
    : language === "en"
      ? `${displayName} has ${formatBookCount(author.books.length, language)} in the Sahitya Niketan online catalogue. Open any title to explore its full record.`
      : language === "hi"
        ? `${displayName} की ${formatDigits(author.books.length, language)} पुस्तकें साहित्य निकेतन की ऑनलाइन सूची में उपलब्ध हैं। पूरा विवरण देखने के लिए किसी भी पुस्तक पर क्लिक करें।`
        : `${displayName} यांची ${formatDigits(author.books.length, language)} पुस्तके साहित्य निकेतनच्या ऑनलाइन ग्रंथसूचीत उपलब्ध आहेत. संपूर्ण माहितीसाठी कोणत्याही पुस्तकावर क्लिक करा.`;

  const activeGroup = author.groups.find((group) => group.category === activeCategory);
  const shownBooks = activeGroup ? activeGroup.books : author.books;
  const showPopularList = author.books.length > 4;

  // Show only photographed authors in the visual "More Authors" gallery
  // so there are zero giant empty monogram boxes or half-clipped edges.
  const related = useMemo(() => {
    const currentCategories = new Set(author.groups.map((group) => group.category));
    return allAuthors
      .filter((other) => other.slug !== author.slug && Boolean(other.photo))
      .map((other) => ({
        author: other,
        shared: other.groups.filter((group) => currentCategories.has(group.category)).length,
      }))
      .sort(
        (a, b) =>
          b.shared - a.shared ||
          a.author.rank - b.author.rank ||
          b.author.books.length - a.author.books.length
      )
      .slice(0, 6)
      .map((entry) => entry.author);
  }, [allAuthors, author]);

  const markCopied = () => {
    setShareCopied(true);
    onAnnounce(
      tr(
        language,
        "लेखकाची लिंक कॉपी झाली",
        "लेखक का लिंक कॉपी हो गया",
        "Author link copied to clipboard"
      )
    );
    if (shareTimerRef.current !== null) {
      window.clearTimeout(shareTimerRef.current);
    }
    shareTimerRef.current = window.setTimeout(() => setShareCopied(false), 2200);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${authorHref(author.slug)}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${displayName} — ${tr(language, "साहित्य निकेतन", "साहित्य निकेतन", "Sahitya Niketan")}`,
          text: tr(
            language,
            `${displayName} यांची साहित्य निकेतन ग्रंथसूचीतील पुस्तके पहा`,
            `${displayName} की साहित्य निकेतन सूची की पुस्तकें देखें`,
            `Explore books by ${displayName} in the Sahitya Niketan catalogue`
          ),
          url,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      markCopied();
    } catch {
      window.prompt(
        tr(language, "ही लिंक कॉपी करा", "यह लिंक कॉपी करें", "Copy this link"),
        url
      );
    }
  };

  const chipClass = (active: boolean) =>
    cn(
      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]",
      active
        ? "border-[#800020] bg-[#800020] text-white dark:border-[#E5B869] dark:bg-[#E5B869] dark:text-[#18080A]"
        : "border-[#DFD2BC] bg-[#FFFCF6] text-[#4A3E34] hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#D5C2B4] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
    );

  const sectionHeadingClass = cn(
    "flex items-center gap-2.5 font-marathi-body text-[17px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-lg",
    language === "en" ? "uppercase tracking-[0.06em]" : "tracking-normal"
  );

  return (
    <article className="pb-6">
      {/* Top action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={AUTHOR_INDEX_HREF}
          scroll={false}
          onClick={onBackClick}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DFD2BC] bg-[#FFFCF6] px-4 py-1.5 text-xs font-semibold text-[#5C4E42] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#C4B4A6] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{tr(language, "सर्व लेखक", "सभी लेखक", "All authors")}</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleFollow}
            aria-pressed={isFollowed}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] dark:focus-visible:ring-[#E5B869]",
              isFollowed
                ? "border-[#800020] bg-[#800020] text-white hover:bg-[#66001A] dark:border-[#E5B869] dark:bg-[#E5B869] dark:text-[#18080A]"
                : "border-[#800020] bg-[#FFFCF6] text-[#800020] hover:bg-[#800020] hover:text-white dark:border-[#E5B869] dark:bg-[#1A1215] dark:text-[#E5B869] dark:hover:bg-[#E5B869] dark:hover:text-[#18080A]"
            )}
          >
            {isFollowed ? (
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {isFollowed
                ? tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")
                : tr(language, "फॉलो करा", "फ़ॉलो करें", "Follow")}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DFD2BC] bg-[#FFFCF6] px-4 py-1.5 text-xs font-semibold text-[#5C4E42] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#C4B4A6] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
          >
            {shareCopied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {shareCopied
                ? tr(language, "कॉपी झाले", "कॉपी हो गया", "Copied")
                : tr(language, "शेअर करा", "शेअर करें", "Share")}
            </span>
          </button>
        </div>
      </div>

      {/* ── Clean Open Editorial Monograph Hero (compact side-by-side on mobile; untouched asymmetric 12-col on desktop) ── */}
      <section
        id="author-hero"
        aria-labelledby="author-name"
        className="mt-6 grid grid-cols-[104px_minmax(0,1fr)] items-start gap-x-4 gap-y-5 sm:mt-8 sm:grid-cols-[136px_minmax(0,1fr)] sm:gap-x-6 md:mt-10 md:grid-cols-12 md:gap-x-12 md:gap-y-0"
      >
        {/* Left: Compact portrait on mobile; full 4:5 monograph matte on desktop */}
        <div className="col-start-1 row-start-1 md:col-span-4 md:row-span-2">
          <div className="group relative aspect-[4/5] w-full">
            <AuthorAvatar
              photo={author.photo}
              initialName={displayName}
              alt={displayName}
              priority
              archivalTone={Boolean(author.photo)}
              sizes="(max-width: 639px) 104px, (max-width: 767px) 136px, 340px"
              className="rounded-xl shadow-[0_14px_34px_-22px_rgba(45,18,12,0.35)] md:rounded-2xl md:shadow-[0_18px_42px_-26px_rgba(45,18,12,0.35)]"
            />
          </div>
          {author.photo && author.photoCredit && (
            <p className="mt-2.5 hidden text-[11px] text-[#8A7868] dark:text-[#9E8B7E] md:block">
              {tr(language, "सौजन्य:", "सौजन्य:", "Credit:")} {author.photoCredit}
            </p>
          )}
        </div>

        {/* Right Top: Author identity header (sits beside portrait on mobile, above rule on desktop) */}
        <header className="col-start-2 row-start-1 self-center border-0 pb-0 md:col-span-8 md:col-start-5 md:self-start md:border-b-2 md:border-[#800020] md:pb-6 dark:md:border-[#E5B869]">
          <p
            className={cn(
              "text-[11px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-xs md:text-[13px]",
              language === "en" ? "uppercase tracking-[0.08em]" : "tracking-normal"
            )}
          >
            {author.isFallback
              ? tr(language, "ग्रंथसूची लेखक", "ग्रंथसूची लेखक", "Catalogue Author")
              : tr(language, "लेखक परिचय", "लेखक परिचय", "Author Profile")}
            {author.period ? ` · ${author.period[language]}` : ""}
          </p>

          <h1
            id="author-name"
            lang={language}
            className={cn(
              headingFont,
              "mt-1.5 text-[24px] font-bold leading-[1.2] text-[#1E1915] dark:text-[#FAF2E8] sm:text-3xl md:mt-2.5 md:text-5xl"
            )}
            style={{ textWrap: "balance" }}
          >
            {displayName}
          </h1>

          {author.genres && (
            <p className="mt-1.5 font-marathi-body text-[13.5px] font-semibold leading-snug text-[#5C4E42] dark:text-[#D5C2B4] sm:text-base md:mt-2 md:text-lg">
              {author.genres[language]}
            </p>
          )}
        </header>

        {/* Right Bottom: Facts + Biography (full-width under header on mobile; stays inside col 5..12 on desktop) */}
        <div className="col-span-2 row-start-2 border-t-2 border-[#800020] pt-5 dark:border-[#E5B869] md:col-span-8 md:col-start-5 md:row-start-2 md:border-t-0 md:pt-0">
          {/* Compact non-cluttered facts strip */}
          <dl className="grid grid-cols-3 gap-x-3 gap-y-3 border-b border-[#E5DAC6] pb-5 dark:border-[#2C1E23] sm:gap-x-6 md:mt-6 md:pb-6">
            <div>
              <dt className="text-[11px] font-bold text-[#8C6508] dark:text-[#E5B869]">
                {tr(language, "भाषा", "भाषा", "Language")}
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-[#1E1915] dark:text-[#FAF2E8] sm:text-sm">
                {languagesLabel}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold text-[#8C6508] dark:text-[#E5B869]">
                {tr(language, "ग्रंथसंग्रह", "ग्रंथ संग्रह", "Books")}
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-[#1E1915] dark:text-[#FAF2E8] sm:text-sm">
                {formatBookCount(author.books.length, language)}
              </dd>
            </div>
            {author.avgRating > 0 && (
              <div>
                <dt className="text-[11px] font-bold text-[#8C6508] dark:text-[#E5B869]">
                  {tr(language, "वाचक रेटिंग", "पाठक रेटिंग", "Rating")}
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-[#1E1915] dark:text-[#FAF2E8] sm:text-sm">
                  <Star className="h-3.5 w-3.5 fill-[#C5A059] text-[#C5A059]" aria-hidden="true" />
                  <span>
                    {formatRating(author.avgRating, language)} / {formatDigits(5, language)}
                  </span>
                </dd>
              </div>
            )}
          </dl>

          {/* Biography with resume-style bold heading */}
          <section aria-labelledby="author-about-heading" className="mt-6 md:mt-8">
            <h2 id="author-about-heading" className={cn(sectionHeadingClass, "border-b border-[#D8C9B0] pb-2 dark:border-[#3A282E]")}>
              <span
                aria-hidden="true"
                className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]"
              />
              <span>{tr(language, "परिचय", "परिचय", "Biography")}</span>
            </h2>
            <p
              lang={language}
              className="mt-3.5 max-w-2xl text-[15px] leading-[1.82] text-[#3B3027] dark:text-[#E2D6C8] md:mt-4 md:text-[16.5px] md:leading-[1.85]"
            >
              {bioText}
            </p>
            {author.photo && author.photoCredit && (
              <p className="mt-3 text-[11px] text-[#8A7868] dark:text-[#9E8B7E] md:hidden">
                {tr(language, "सौजन्य:", "सौजन्य:", "Credit:")} {author.photoCredit}
              </p>
            )}
          </section>
        </div>
      </section>

      {/* ── Published Works (shows Popular list separately only when > 4 books, avoiding duplicates!) ── */}
      <section
        id="author-discography"
        aria-labelledby="author-discography-heading"
        className="mt-16 scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8C9B0] pb-2.5 dark:border-[#3A282E]">
          <h2 id="author-discography-heading" className={sectionHeadingClass}>
            <span
              aria-hidden="true"
              className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]"
            />
            <span>
              {tr(language, "प्रकाशित व उपलब्ध पुस्तके", "उपलब्ध पुस्तकें", "Published Works")}
            </span>
          </h2>
          <span className="text-xs font-semibold text-[#7A6858] dark:text-[#B8A699]">
            {formatBookCount(author.books.length, language)}
          </span>
        </div>

        {/* Popular ranked strip ONLY when the author has enough books to make it distinct */}
        {showPopularList && (
          <ol className="mt-6 divide-y divide-[#E5DAC6] border-b border-[#E5DAC6] dark:divide-[#2C1E23] dark:border-[#2C1E23]">
            {author.popular.slice(0, 3).map((book, index) => {
              const year = bookYear(book, language);
              return (
                <li key={`pop-${book.id}`}>
                  <Link
                    href={`/catalogue/${book.id}`}
                    className="group flex items-center gap-4 px-2 py-3 transition-colors hover:bg-[#F3ECE0]/80 dark:hover:bg-[#1E1418]"
                  >
                    <span className="w-6 shrink-0 text-center font-marathi-heading text-sm font-bold text-[#8C6508] dark:text-[#E5B869]">
                      {formatDigits(index + 1, language)}
                    </span>
                    <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded-md bg-[#EFE8DC] ring-1 ring-black/10">
                      <BookCover book={book} language={language} sizes="48px" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        lang={bookTitleLang(book, language)}
                        className="block truncate font-marathi-heading text-[16px] font-bold text-[#1E1915] group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]"
                      >
                        {bookTitle(book, language)}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#6B5D51] dark:text-[#B8A699]">
                        {bookCategory(book, language)}
                        {year ? ` · ${year}` : ""}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#A89682] transition-transform group-hover:translate-x-1 group-hover:text-[#800020] dark:group-hover:text-[#E5B869]" />
                  </Link>
                </li>
              );
            })}
          </ol>
        )}

        {author.groups.length > 1 && (
          <div
            role="group"
            aria-label={tr(language, "श्रेणीनुसार गाळणी", "श्रेणी से फ़िल्टर करें", "Filter by genre")}
            className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              aria-pressed={!activeGroup}
              onClick={() => setActiveCategory("all")}
              className={chipClass(!activeGroup)}
            >
              <span>{tr(language, "सर्व", "सभी", "All")}</span>
              <span className="opacity-70">{formatDigits(author.books.length, language)}</span>
            </button>
            {author.groups.map((group) => (
              <button
                key={group.category}
                type="button"
                aria-pressed={activeGroup?.category === group.category}
                onClick={() => setActiveCategory(group.category)}
                className={chipClass(activeGroup?.category === group.category)}
              >
                <span>{groupLabel(group, language)}</span>
                <span className="opacity-70">{formatDigits(group.books.length, language)}</span>
              </button>
            ))}
          </div>
        )}

        <ul
          role="list"
          className="mt-7 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
        >
          {shownBooks.map((book) => {
            const year = bookYear(book, language);
            return (
              <li key={book.id}>
                <Link
                  href={`/catalogue/${book.id}`}
                  className="group flex h-full flex-col rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-4 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-[#DFD2BC] bg-[#EFE8DC] shadow-[0_14px_30px_-18px_rgba(45,18,12,0.4)] transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_22px_38px_-18px_rgba(45,18,12,0.45)] dark:border-[#3A282E] dark:bg-[#23181C]">
                    <BookCover
                      book={book}
                      language={language}
                      sizes="(min-width: 1024px) 210px, (min-width: 640px) 30vw, 45vw"
                    />
                  </div>
                  <div className="mt-3">
                    <h3
                      lang={bookTitleLang(book, language)}
                      className="line-clamp-2 font-marathi-heading text-[16px] font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]"
                    >
                      {bookTitle(book, language)}
                    </h3>
                    <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-[#6B5D51] dark:text-[#B8A699]">
                      <span>{bookCategory(book, language)}</span>
                      {year && (
                        <>
                          <span aria-hidden="true" className="text-[#C8B9A6] dark:text-[#523E44]">·</span>
                          <span>{year}</span>
                        </>
                      )}
                      {book.rating > 0 && (
                        <>
                          <span aria-hidden="true" className="text-[#C8B9A6] dark:text-[#523E44]">·</span>
                          <span className="inline-flex items-center gap-0.5 font-semibold text-[#8C6508] dark:text-[#E5B869]">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            {formatRating(book.rating, language)}
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Symmetrical More Authors Gallery (photographed writers only, matching archival matte) ── */}
      {related.length > 0 && (
        <section aria-labelledby="related-authors-heading" className="mt-16">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8C9B0] pb-2.5 dark:border-[#3A282E]">
            <h2 id="related-authors-heading" className={sectionHeadingClass}>
              <span
                aria-hidden="true"
                className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]"
              />
              <span>{tr(language, "इतर साहित्यिक", "अन्य साहित्यकार", "More Authors")}</span>
            </h2>
            <Link
              href={AUTHOR_INDEX_HREF}
              scroll={false}
              onClick={onBackClick}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#800020] transition-colors hover:underline dark:text-[#E5B869]"
            >
              <span>{tr(language, "सर्व लेखक पहा", "सभी लेखक देखें", "View all")}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul
            role="list"
            className="mt-7 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-6"
          >
            {related.map((other) => {
              const otherName = other.name[language];
              return (
                <li key={other.slug}>
                  <Link
                    href={authorHref(other.slug)}
                    scroll={false}
                    onClick={onOpenAuthorClick}
                    className="group flex flex-col rounded-xl outline-none transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-4 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
                  >
                    <div className="relative aspect-[4/5] w-full">
                      <AuthorAvatar
                        photo={other.photo}
                        initialName={otherName}
                        alt={otherName}
                        archivalTone
                        sizes="(min-width: 768px) 16vw, 44vw"
                      />
                    </div>
                    <h3
                      lang={language}
                      className="mt-2.5 line-clamp-2 font-marathi-heading text-[14.5px] font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]"
                    >
                      {otherName}
                    </h3>
                    <p className="mt-0.5 text-[11.5px] font-medium text-[#6B5D51] dark:text-[#B8A699]">
                      {formatBookCount(other.books.length, language)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Loading / error / empty states                                     */
/* ------------------------------------------------------------------ */

function AuthorsLoadingState({
  detail,
  language,
}: {
  detail: boolean;
  language: Language;
}) {
  return (
    <div aria-busy="true" className="space-y-6">
      <span className="sr-only">
        {tr(language, "लेखक लोड होत आहेत...", "लेखक लोड हो रहे हैं...", "Loading authors...")}
      </span>
      {detail ? (
        <>
          <div className="animate-pulse rounded-[1.75rem] border border-[#E5DDD0] bg-white p-6 motion-reduce:animate-none dark:border-[#332228] dark:bg-[#1E1418] sm:rounded-[2rem] sm:p-9">
            <div className="flex flex-col items-center gap-6 md:flex-row md:items-end">
              <div className="h-36 w-36 shrink-0 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22] sm:h-44 sm:w-44 md:h-52 md:w-52" />
              <div className="w-full flex-1 space-y-3">
                <div className="mx-auto h-3 w-28 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22] md:mx-0" />
                <div className="mx-auto h-10 w-3/4 rounded-xl bg-[#EDE4D3] dark:bg-[#2A1D22] md:mx-0 md:w-2/3" />
                <div className="mx-auto h-4 w-40 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22] md:mx-0" />
                <div className="mx-auto flex justify-center gap-2 pt-2 md:mx-0 md:justify-start">
                  <div className="h-8 w-24 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
                  <div className="h-8 w-28 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse items-center gap-4 rounded-2xl border border-[#E5DDD0] bg-white p-4 motion-reduce:animate-none dark:border-[#332228] dark:bg-[#1E1418]"
                >
                  <div className="h-[66px] w-11 shrink-0 rounded-lg bg-[#EDE4D3] dark:bg-[#2A1D22]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/2 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
                    <div className="h-3 w-1/3 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
                  </div>
                </div>
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-3xl border border-[#E5DDD0] bg-white motion-reduce:animate-none dark:border-[#332228] dark:bg-[#1E1418] lg:col-span-4" />
          </div>
        </>
      ) : (
        <>
          <div className="animate-pulse rounded-3xl border border-[#E5DDD0] bg-white px-6 py-8 motion-reduce:animate-none dark:border-[#332228] dark:bg-[#1E1418]">
            <div className="h-3 w-28 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
            <div className="mt-4 h-8 w-56 rounded-xl bg-[#EDE4D3] dark:bg-[#2A1D22]" />
            <div className="mt-3 h-3 w-full max-w-md rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
            <div className="mt-7 h-11 w-full max-w-sm rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
          </div>
          <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 12 }).map((_, index) => (
              <li key={index} className="flex flex-col items-center gap-3">
                <div className="aspect-square w-full max-w-[170px] animate-pulse rounded-full bg-[#EDE4D3] motion-reduce:animate-none dark:bg-[#2A1D22]" />
                <div className="h-3.5 w-24 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
                <div className="h-3 w-16 rounded-full bg-[#EDE4D3] dark:bg-[#2A1D22]" />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function AuthorsErrorState({
  language,
  onRetry,
}: {
  language: Language;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-md rounded-3xl border border-[#E5DDD0] bg-white px-6 py-12 text-center shadow-2xs dark:border-[#332228] dark:bg-[#1E1418]"
    >
      <BookOpen className="mx-auto h-10 w-10 text-stone-300 dark:text-stone-600" aria-hidden="true" />
      <h2 className="mt-3 text-balance font-marathi-heading text-lg font-bold text-stone-900 dark:text-[#FAF2E8]">
        {tr(language, "लेखकांची माहिती लोड होऊ शकली नाही", "लेखकों की जानकारी लोड नहीं हो सकी", "Couldn't load the authors")}
      </h2>
      <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-stone-500 dark:text-stone-400">
        {tr(
          language,
          "कृपया इंटरनेट जोडणी तपासा आणि पुन्हा प्रयत्न करा.",
          "कृपया इंटरनेट कनेक्शन जाँचें और फिर से प्रयास करें।",
          "Check your connection and try again."
        )}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#800020] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#66001A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:bg-[#E5B869] dark:text-[#18080A] dark:hover:bg-[#D9A94F] dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
      >
        {tr(language, "पुन्हा प्रयत्न करा", "फिर से प्रयास करें", "Try again")}
      </button>
    </div>
  );
}

function AuthorsEmptyState({ language }: { language: Language }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-dashed border-[#E5DDD0] bg-white/70 px-6 py-14 text-center dark:border-[#332228] dark:bg-[#1E1418]/70">
      <Users className="mx-auto h-10 w-10 text-stone-300 dark:text-stone-600" aria-hidden="true" />
      <h2 className="mt-3 text-balance font-marathi-heading text-lg font-bold text-stone-900 dark:text-[#FAF2E8]">
        {tr(language, "ग्रंथसूचीत अजून लेखक नाहीत", "सूची में अभी कोई लेखक नहीं", "No authors in the catalogue yet")}
      </h2>
      <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-stone-500 dark:text-stone-400">
        {tr(
          language,
          "पुस्तके जोडल्यावर त्यांचे लेखक येथे स्वयंचलितपणे दिसतील.",
          "पुस्तकें जोड़ने पर उनके लेखक यहाँ अपने आप दिखेंगे।",
          "Authors will appear here automatically once books are added to the catalogue."
        )}
      </p>
      <Link
        href="/catalogue"
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#800020] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#66001A] dark:bg-[#E5B869] dark:text-[#18080A] dark:hover:bg-[#D9A94F]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{tr(language, "संपूर्ण ग्रंथसूची पहा", "पूरी सूची देखें", "View the catalogue")}</span>
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Public view                                                        */
/* ------------------------------------------------------------------ */

export function AuthorsView() {
  const { language } = useLanguage();
  const searchParams = useSearchParams();

  const [books, setBooks] = useState<BookVolume[] | null>(null);
  const [customAuthors, setCustomAuthors] = useState<AuthorProfile[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [followed, setFollowed] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [followingOnly, setFollowingOnly] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const pendingScrollRef = useRef<"hero" | "index" | null>(null);

  const rawAuthor = searchParams.get("author") ?? "";

  /* Load admin-added author profiles (merged with the curated ones). */
  useEffect(() => {
    let cancelled = false;
    fetch("/api/authors")
      .then((r) => (r.ok ? r.json() : { authors: [] }))
      .then((data: { authors?: AuthorProfile[] }) => {
        if (!cancelled && Array.isArray(data.authors)) setCustomAuthors(data.authors);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  /* Load the catalogue once (module cache keeps author switching instant). */
  useEffect(() => {
    if (authorsBooksCache && Date.now() - authorsBooksCache.at < AUTHOR_CACHE_TTL) {
      setBooks(authorsBooksCache.books);
      setStatus("ready");
      return;
    }

    const controller = new AbortController();
    setStatus("loading");

    fetch("/api/books?limit=100", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Catalogue request failed (${response.status})`);
        }
        return response.json() as Promise<{ books?: BookVolume[] }>;
      })
      .then((data) => {
        const list = Array.isArray(data.books) ? data.books : [];
        authorsBooksCache = { books: list, at: Date.now() };
        setBooks(list);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      });

    return () => controller.abort();
  }, [reloadKey]);

  /* Restore followed authors from localStorage. */
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(FOLLOW_STORAGE_KEY);
      if (!stored) return;
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        setFollowed(parsed.filter((value): value is string => typeof value === "string"));
      }
    } catch {
      /* Ignore corrupt or unavailable storage. */
    }
  }, []);

  const collections = useMemo(
    () => (books ? buildAuthorCollections(books, customAuthors) : []),
    [books, customAuthors]
  );

  const selectedAuthor = useMemo(
    () =>
      rawAuthor
        ? collections.find((collection) => collection.slug === rawAuthor) ?? null
        : null,
    [collections, rawAuthor]
  );

  const normalizedQuery = canonAuthorKey(query).toLowerCase();
  const filteredCollections = useMemo(() => {
    return collections.filter((collection) => {
      if (followingOnly && !followed.includes(collection.slug)) return false;
      if (!normalizedQuery) return true;
      return [collection.name.mr, collection.name.hi, collection.name.en].some((name) =>
        canonAuthorKey(name).toLowerCase().includes(normalizedQuery)
      );
    });
  }, [collections, followingOnly, followed, normalizedQuery]);

  const followedCount = useMemo(
    () =>
      collections.reduce(
        (count, collection) =>
          count + (followed.includes(collection.slug) ? 1 : 0),
        0
      ),
    [collections, followed]
  );

  /* After switching between index and an author, bring the new view into frame. */
  useEffect(() => {
    const target = pendingScrollRef.current;
    if (!target) return;
    pendingScrollRef.current = null;
    const frame = window.requestAnimationFrame(() => {
      const id = target === "hero" ? "author-hero" : "authors-view";
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selectedAuthor?.slug]);

  const toggleFollow = (author: AuthorCollection) => {
    const nowFollowing = !followed.includes(author.slug);
    const next = nowFollowing
      ? [...followed, author.slug]
      : followed.filter((slug) => slug !== author.slug);
    setFollowed(next);
    try {
      window.localStorage.setItem(FOLLOW_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* Storage unavailable — follow state still works for this visit. */
    }
    const name = author.name[language];
    setLiveMessage(
      nowFollowing
        ? tr(
            language,
            `${name} यांना फॉलो केले`,
            `${name} को फ़ॉलो किया गया`,
            `Following ${name}`
          )
        : tr(
            language,
            `${name} यांना अनफॉलो केले`,
            `${name} को अनफ़ॉलो किया गया`,
            `Unfollowed ${name}`
          )
    );
  };

  const isPlainClick = (event: MouseEvent<HTMLAnchorElement>) =>
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;

  const markOpenAuthor = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    pendingScrollRef.current = "hero";
  };

  const markBackToIndex = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    pendingScrollRef.current = "index";
  };

  let content: ReactNode;
  if (status === "loading") {
    content = <AuthorsLoadingState detail={Boolean(rawAuthor)} language={language} />;
  } else if (status === "error") {
    content = (
      <AuthorsErrorState
        language={language}
        onRetry={() => {
          authorsBooksCache = null;
          setReloadKey((key) => key + 1);
        }}
      />
    );
  } else if (collections.length === 0) {
    content = <AuthorsEmptyState language={language} />;
  } else if (selectedAuthor) {
    content = (
      <AuthorDetail
        key={selectedAuthor.slug}
        author={selectedAuthor}
        allAuthors={collections}
        language={language}
        isFollowed={followed.includes(selectedAuthor.slug)}
        onToggleFollow={() => toggleFollow(selectedAuthor)}
        onAnnounce={setLiveMessage}
        onBackClick={markBackToIndex}
        onOpenAuthorClick={markOpenAuthor}
      />
    );
  } else {
    content = (
      <AuthorIndex
        collections={collections}
        filtered={filteredCollections}
        language={language}
        followed={followed}
        followedCount={followedCount}
        query={query}
        onQueryChange={setQuery}
        followingOnly={followingOnly}
        onFollowingOnlyChange={setFollowingOnly}
        hasUnknownAuthor={Boolean(rawAuthor)}
        onOpenAuthorClick={markOpenAuthor}
      />
    );
  }

  return (
    <div id="authors-view" className="scroll-mt-24">
      <p aria-live="polite" className="sr-only">
        {liveMessage}
      </p>
      {content}
    </div>
  );
}

export default AuthorsView;
