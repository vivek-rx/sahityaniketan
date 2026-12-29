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
  accent,
  initialName,
  alt,
  priority = false,
  sizes,
  className,
}: {
  photo?: string;
  accent: [string, string];
  initialName: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative h-full w-full rounded-full p-[3px] transition-transform duration-500 group-hover:scale-[1.03]",
        className
      )}
      style={{
        backgroundImage: `linear-gradient(140deg, ${accent[1]} 0%, ${accent[0]} 100%)`,
      }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-full bg-[#E9DFD2] dark:bg-[#25181C]">
        {photo ? (
          <Image
            src={photo}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center [container-type:inline-size]"
            style={{
              backgroundImage: `linear-gradient(140deg, ${accent[0]} 0%, ${accent[1]} 100%)`,
            }}
          >
            <span className="select-none font-marathi-heading text-[46cqw] font-black leading-[1.2] text-white/90">
              {authorInitial(initialName)}
            </span>
          </div>
        )}
      </div>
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
  const altName = language === "en" ? author.name.mr : author.name.en;
  const showAlt =
    Boolean(altName) &&
    canonAuthorKey(altName) !== canonAuthorKey(displayName);

  return (
    <Link
      href={authorHref(author.slug)}
      scroll={false}
      onClick={onOpenAuthorClick}
      aria-label={`${displayName} — ${formatBookCount(author.books.length, language)}`}
      className="group flex h-full flex-col items-center rounded-3xl p-2 text-center outline-none transition-transform duration-200 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
    >
      <div className="relative aspect-square w-full max-w-[170px]">
        <AuthorAvatar
          photo={author.photo}
          accent={author.accent}
          initialName={displayName}
          alt=""
          sizes="(min-width: 1280px) 170px, (min-width: 1024px) 160px, (min-width: 768px) 22vw, (min-width: 640px) 30vw, 44vw"
          className="shadow-lg ring-2 ring-white dark:ring-[#1E1418]"
        />
        <span
          aria-hidden="true"
          className="absolute inset-[3px] flex items-center justify-center rounded-full bg-black/0 opacity-0 transition-[background-color,opacity] duration-200 group-hover:bg-black/40 group-hover:opacity-100 group-focus-visible:bg-black/40 group-focus-visible:opacity-100"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#800020] shadow-lg">
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            {tr(language, "पुस्तके पहा", "पुस्तकें देखें", "View books")}
          </span>
        </span>
        {isFollowed && (
          <span
            title={tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")}
            className="absolute bottom-1 right-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#800020] text-white ring-2 ring-white dark:bg-[#E5B869] dark:text-[#18080A] dark:ring-[#120B0D]"
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="mt-3 flex w-full flex-col items-center">
        <h3
          lang={language}
          className="line-clamp-2 text-balance font-marathi-heading text-sm font-extrabold leading-snug text-stone-900 transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-base"
        >
          {displayName}
        </h3>
        {showAlt && (
          <p
            lang={language === "en" ? "mr" : "en"}
            className="mt-0.5 line-clamp-1 max-w-full text-[11px] font-medium text-stone-500 dark:text-stone-400"
          >
            {altName}
          </p>
        )}
        <p className="mt-1.5 inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold text-stone-500 dark:text-stone-400">
          <span>{formatBookCount(author.books.length, language)}</span>
          {author.avgRating > 0 && (
            <>
              <span aria-hidden="true" className="text-stone-300 dark:text-stone-600">
                •
              </span>
              <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-[#E5B869]">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                {formatRating(author.avgRating, language)}
              </span>
            </>
          )}
        </p>
      </div>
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

  return (
    <div>
      {hasUnknownAuthor && (
        <div
          role="status"
          className="mb-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-100"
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

      <div className="relative overflow-hidden rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-2xs dark:border-[#332228] dark:bg-[#1E1418] sm:p-7">
        {/* Decorative backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#800020]/10 blur-3xl dark:bg-[#E5B869]/10" />
          <div className="absolute -bottom-28 left-1/4 h-56 w-56 rounded-full bg-[#C5A059]/10 blur-3xl" />
        </div>

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#800020]/20 bg-[#800020]/10 px-3 py-1 text-[11px] font-bold text-[#800020] dark:border-[#E5B869]/25 dark:bg-[#E5B869]/10 dark:text-[#E5B869]">
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              {tr(language, "साहित्यिक वाणी", "साहित्यिक स्वर", "Literary voices")}
            </span>
            <h2 className="mt-3 text-balance font-marathi-heading text-2xl font-black leading-tight text-stone-900 dark:text-[#FAF2E8] sm:text-3xl lg:text-4xl">
              {tr(language, "लेखक शोधा", "लेखक खोजें", "Browse authors")}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              {tr(
                language,
                "आवडत्या साहित्यिकाचे छायाचित्र निवडा — त्यांची सर्व पुस्तके, परिचय आणि लोकप्रिय कृती एकाच पानावर पहा.",
                "अपने पसंदीदा साहित्यकार का चित्र चुनें — उनकी सभी पुस्तकें, परिचय और लोकप्रिय कृतियाँ एक ही पृष्ठ पर देखें।",
                "Pick a writer's portrait to open their page with popular books, complete works and biography."
              )}
            </p>
          </div>

          <dl className="grid shrink-0 grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FAF8F5] px-4 py-3 dark:border-[#332228] dark:bg-[#180E11]">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {tr(language, "लेखक", "लेखक", "Authors")}
              </dt>
              <dd className="mt-0.5 font-marathi-heading text-2xl font-black leading-none text-[#800020] dark:text-[#E5B869]">
                {formatDigits(collections.length, language)}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FAF8F5] px-4 py-3 dark:border-[#332228] dark:bg-[#180E11]">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {tr(language, "पुस्तके", "पुस्तकें", "Books")}
              </dt>
              <dd className="mt-0.5 font-marathi-heading text-2xl font-black leading-none text-[#800020] dark:text-[#E5B869]">
                {formatDigits(totalBooks, language)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Toolbar */}
        <div className="relative mt-6 flex flex-col gap-3 border-t border-[#E5DDD0] pt-5 dark:border-[#332228] lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="author-search" className="sr-only">
              {tr(language, "लेखकाचे नाव शोधा", "लेखक का नाम खोजें", "Search authors")}
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-stone-500"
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
              className="h-11 w-full rounded-full border border-[#E5DDD0] bg-[#FAF8F5] pl-11 pr-11 text-base text-stone-900 outline-none transition-[border-color,box-shadow,background-color] placeholder:text-stone-400 focus:border-[#800020] focus:bg-white focus:ring-2 focus:ring-[#800020]/20 dark:border-[#332228] dark:bg-[#180E11] dark:text-[#FAF2E8] dark:placeholder:text-stone-500 dark:focus:border-[#E5B869] dark:focus:bg-[#1E1418] dark:focus:ring-[#E5B869]/20 sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label={tr(language, "शोध साफ करा", "खोज साफ़ करें", "Clear search")}
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-stone-500 transition-colors hover:bg-[#F3ECE3] hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] dark:text-stone-400 dark:hover:bg-[#2A1D22] dark:hover:text-[#FAF2E8] dark:focus-visible:ring-[#E5B869]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              aria-pressed={followingOnly}
              onClick={() => onFollowingOnlyChange(!followingOnly)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]",
                followingOnly
                  ? "border-[#800020] bg-[#800020] text-white shadow-xs hover:bg-[#66001A] dark:border-[#E5B869] dark:bg-[#E5B869] dark:text-[#18080A] dark:hover:bg-[#D9A94F]"
                  : "border-[#E5DDD0] bg-white text-stone-700 hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1E1418] dark:text-stone-200 dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
              )}
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none",
                  followingOnly
                    ? "bg-white/20"
                    : "bg-[#F3ECE3] text-stone-600 dark:bg-[#2A1D22] dark:text-stone-300"
                )}
              >
                {formatDigits(followedCount, language)}
              </span>
            </button>

            <p role="status" className="text-xs font-semibold text-stone-500 dark:text-stone-400">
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
      </div>

      {/* Author grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-[#E5DDD0] bg-white/70 px-6 py-14 text-center dark:border-[#332228] dark:bg-[#1E1418]/70">
          <Search className="mx-auto h-8 w-8 text-stone-300 dark:text-stone-600" aria-hidden="true" />
          <h3 className="mt-3 text-balance font-marathi-heading text-lg font-bold text-stone-800 dark:text-[#FAF2E8]">
            {followingOnly && followedCount === 0
              ? tr(language, "अजून कोणताही लेखक फॉलो केलेला नाही", "अभी तक कोई लेखक फ़ॉलो नहीं किया", "No followed authors yet")
              : tr(language, "एकही लेखक सापडला नाही", "कोई लेखक नहीं मिला", "No authors found")}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500 dark:text-stone-400">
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
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#800020] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#66001A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:bg-[#E5B869] dark:text-[#18080A] dark:hover:bg-[#D9A94F] dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
          >
            {tr(language, "सर्व लेखक दाखवा", "सभी लेखक दिखाएँ", "Show all authors")}
          </button>
        </div>
      ) : (
        <ul
          role="list"
          className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        >
          {filtered.map((author) => (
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
  const altName = language === "en" ? author.name.mr : author.name.en;
  const showAltName =
    Boolean(altName) && canonAuthorKey(altName) !== canonAuthorKey(displayName);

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

  const related = useMemo(() => {
    const currentCategories = new Set(author.groups.map((group) => group.category));
    return allAuthors
      .filter((other) => other.slug !== author.slug)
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
      .slice(0, 8)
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
        : "border-[#E5DDD0] bg-white text-stone-700 hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1E1418] dark:text-stone-200 dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
    );

  return (
    <article>
      {/* ── Artist-style hero ─────────────────────────────────────── */}
      <section
        id="author-hero"
        aria-labelledby="author-name"
        className="relative scroll-mt-24 overflow-hidden rounded-[1.75rem] border border-white/10 shadow-[0_24px_60px_-28px_rgba(26,10,14,0.6)] sm:rounded-[2rem]"
        style={{
          backgroundColor: author.accent[0],
          backgroundImage: `linear-gradient(135deg, ${author.accent[0]} 0%, ${author.accent[1]} 100%)`,
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl sm:h-96 sm:w-96" />
          <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-black/25 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        </div>

        <div className="relative px-4 pb-7 pt-4 sm:px-7 sm:pb-9 sm:pt-5 lg:px-9 lg:pb-11">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-3">
            <Link
              href={AUTHOR_INDEX_HREF}
              scroll={false}
              onClick={onBackClick}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/25 bg-black/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tr(language, "सर्व लेखक", "सभी लेखक", "All authors")}</span>
            </Link>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/25 bg-black/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {shareCopied ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              ) : (
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {shareCopied
                  ? tr(language, "लिंक कॉपी झाली!", "लिंक कॉपी हो गया!", "Link copied!")
                  : tr(language, "शेअर करा", "शेअर करें", "Share")}
              </span>
            </button>
          </div>

          {/* Portrait + identity */}
          <div className="mt-7 flex flex-col items-center gap-6 text-center md:mt-8 md:flex-row md:items-end md:gap-8 md:text-left lg:gap-10">
            <div className="relative h-36 w-36 shrink-0 sm:h-44 sm:w-44 md:h-52 md:w-52 lg:h-60 lg:w-60 xl:h-64 xl:w-64">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-full bg-white/10 blur-xl"
              />
              <AuthorAvatar
                photo={author.photo}
                accent={author.accent}
                initialName={displayName}
                alt={tr(
                  language,
                  `${displayName} यांचे छायाचित्र`,
                  `${displayName} का चित्र`,
                  `Portrait of ${displayName}`
                )}
                priority
                sizes="(min-width: 1280px) 256px, (min-width: 1024px) 240px, (min-width: 768px) 208px, (min-width: 640px) 176px, 144px"
                className="shadow-2xl ring-4 ring-white/25"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/70">
                {author.isFallback
                  ? tr(language, "ग्रंथसूची लेखक", "ग्रंथसूची लेखक", "Catalogue author")
                  : tr(language, "लेखक प्रोफाइल", "लेखक प्रोफ़ाइल", "Author profile")}
              </p>

              {/* Stats line — our "monthly listeners" */}
              <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-bold text-white/90 sm:text-[13px] md:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <Library className="h-3.5 w-3.5 text-white/70" aria-hidden="true" />
                  {formatBookCount(author.books.length, language)}
                </span>
                <span aria-hidden="true" className="text-white/35">
                  •
                </span>
                <span>{formatCategoryCount(author.groups.length, language)}</span>
                {author.avgRating > 0 && (
                  <>
                    <span aria-hidden="true" className="text-white/35">
                      •
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star
                        className="h-3.5 w-3.5 fill-[#F5C76B] text-[#F5C76B]"
                        aria-hidden="true"
                      />
                      {formatRating(author.avgRating, language)}{" "}
                      {tr(language, "सरासरी रेटिंग", "औसत रेटिंग", "avg. rating")}
                    </span>
                  </>
                )}
                {author.totalRatings > 0 && (
                  <>
                    <span aria-hidden="true" className="text-white/35">
                      •
                    </span>
                    <span>
                      {formatDigits(author.totalRatings, language)}{" "}
                      {tr(language, "वाचक रेटिंग", "पाठक रेटिंग", "reader ratings")}
                    </span>
                  </>
                )}
              </p>

              <h2
                id="author-name"
                lang={language}
                className={cn(
                  "mt-1.5 text-balance font-marathi-heading font-black text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.35)]",
                  language === "en"
                    ? "text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl"
                    : "text-4xl leading-[1.28] sm:text-5xl lg:text-6xl xl:text-7xl"
                )}
                style={language === "en" ? undefined : { letterSpacing: 0 }}
              >
                {displayName}
              </h2>

              {showAltName && (
                <p
                  lang={language === "en" ? "mr" : "en"}
                  className="mt-1.5 text-sm font-semibold text-white/70 sm:text-base"
                >
                  {altName}
                </p>
              )}

              {/* Meta chips */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                {author.period && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {author.period[language]}
                  </span>
                )}
                {author.genres && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm">
                    <Feather className="h-3 w-3" aria-hidden="true" />
                    {author.genres[language]}
                  </span>
                )}
                {languagesLabel && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-white/95 backdrop-blur-sm">
                    <Globe className="h-3 w-3" aria-hidden="true" />
                    {languagesLabel}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                <FollowButton
                  following={isFollowed}
                  onClick={onToggleFollow}
                  language={language}
                />
                <a
                  href="#author-discography"
                  onClick={(event) => {
                    event.preventDefault();
                    document
                      .getElementById("author-discography")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-black/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-md transition-colors hover:bg-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{tr(language, "पुस्तके पहा", "पुस्तकें देखें", "Browse books")}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Popular books + discography + biography ──────────────── */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-10 lg:col-span-8">
          {/* Popular books */}
          <section aria-labelledby="author-popular-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="author-popular-heading"
                  className="flex items-center gap-2 font-marathi-heading text-xl font-black text-stone-900 dark:text-[#FAF2E8] sm:text-2xl"
                >
                  <TrendingUp
                    className="h-5 w-5 text-[#800020] dark:text-[#E5B869]"
                    aria-hidden="true"
                  />
                  {tr(language, "लोकप्रिय पुस्तके", "लोकप्रिय पुस्तकें", "Popular books")}
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 sm:text-[13px]">
                  {tr(
                    language,
                    "वाचकांमध्ये सर्वाधिक आवडलेल्या कृती",
                    "पाठकों को सबसे पसंदीदा कृतियाँ",
                    "The most loved works by this author"
                  )}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-[#E5DDD0] bg-white px-2.5 py-1 text-[10px] font-bold text-[#800020] dark:border-[#332228] dark:bg-[#1E1418] dark:text-[#E5B869]">
                {tr(language, "शीर्ष", "शीर्ष", "Top")}{" "}
                {formatDigits(author.popular.length, language)}
              </span>
            </div>

            <div className="mt-4 rounded-3xl border border-[#E5DDD0] bg-white p-1.5 shadow-2xs dark:border-[#332228] dark:bg-[#1E1418] sm:p-2">
              <ol className="space-y-0.5">
                {author.popular.map((book, index) => {
                  const year = bookYear(book, language);
                  return (
                    <li key={book.id}>
                      <Link
                        href={`/catalogue/${book.id}`}
                        className="group flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] dark:hover:bg-[#25181C] dark:focus-visible:ring-[#E5B869] sm:gap-4 sm:px-3.5"
                      >
                        <span className="w-5 shrink-0 text-center font-mono text-sm font-bold text-stone-400 dark:text-stone-500">
                          {formatDigits(index + 1, language)}
                        </span>
                        <span className="relative block h-[66px] w-11 shrink-0 overflow-hidden rounded-lg bg-[#F3ECE3] shadow-md ring-1 ring-black/10 dark:bg-[#25181C] sm:h-[78px] sm:w-[52px]">
                          <BookCover
                            book={book}
                            language={language}
                            sizes="56px"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            lang={bookTitleLang(book, language)}
                            className="block truncate font-marathi-heading text-sm font-bold text-stone-900 transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-[15px]"
                          >
                            {bookTitle(book, language)}
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                            <span>{bookCategory(book, language)}</span>
                            {year && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">{year}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>{languageName(book.language, language)}</span>
                          </span>
                        </span>
                        {book.rating > 0 && (
                          <span className="hidden shrink-0 items-center gap-1 rounded-full border border-amber-200/70 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:border-amber-500/20 dark:bg-amber-950/30 dark:text-[#E5B869] sm:inline-flex">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            {formatRating(book.rating, language)}
                          </span>
                        )}
                        <span
                          aria-hidden="true"
                          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5DDD0] text-stone-500 transition-colors group-hover:border-[#800020] group-hover:bg-[#800020] group-hover:text-white dark:border-[#332228] dark:text-stone-300 dark:group-hover:border-[#E5B869] dark:group-hover:bg-[#E5B869] dark:group-hover:text-[#18080A] sm:inline-flex"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Discography — every book */}
          <section
            id="author-discography"
            aria-labelledby="author-discography-heading"
            className="scroll-mt-24"
          >
            <div>
              <h2
                id="author-discography-heading"
                className="flex items-center gap-2 font-marathi-heading text-xl font-black text-stone-900 dark:text-[#FAF2E8] sm:text-2xl"
              >
                <Library
                  className="h-5 w-5 text-[#800020] dark:text-[#E5B869]"
                  aria-hidden="true"
                />
                {tr(language, "सर्व पुस्तके", "सभी पुस्तकें", "Discography")}
              </h2>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 sm:text-[13px]">
                {tr(
                  language,
                  `${formatDigits(author.books.length, language)} पुस्तकांचा संपूर्ण संग्रह — कोणतेही पुस्तक निवडून त्याचा तपशील पहा.`,
                  `${formatDigits(author.books.length, language)} पुस्तकों का संपूर्ण संग्रह — कोई भी पुस्तक चुनकर उसका विवरण देखें।`,
                  `Every book by ${displayName} in the catalogue — open any title for the full record.`
                )}
              </p>
            </div>

            {author.groups.length > 1 && (
              <div
                role="group"
                aria-label={tr(language, "श्रेणीनुसार गाळणी", "श्रेणी से फ़िल्टर करें", "Filter by genre")}
                className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1"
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
              className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4"
            >
              {shownBooks.map((book) => {
                const year = bookYear(book, language);
                return (
                  <li key={book.id}>
                    <Link
                      href={`/catalogue/${book.id}`}
                      className="group flex h-full flex-col rounded-2xl p-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#800020] dark:focus-visible:ring-[#E5B869]"
                    >
                      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#F3ECE3] shadow-md ring-1 ring-black/10 transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-xl dark:bg-[#25181C]">
                        <BookCover
                          book={book}
                          language={language}
                          sizes="(min-width: 1280px) 230px, (min-width: 1024px) 240px, (min-width: 640px) 30vw, 44vw"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute bottom-2.5 right-2.5 inline-flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-[#800020] text-white opacity-0 shadow-lg transition-[opacity,transform] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-[#E5B869] dark:text-[#18080A]"
                        >
                          <BookOpen className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="mt-2.5 px-0.5">
                        <h3
                          lang={bookTitleLang(book, language)}
                          className="line-clamp-2 text-balance font-marathi-heading text-[13px] font-bold leading-snug text-stone-900 transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-sm"
                        >
                          {bookTitle(book, language)}
                        </h3>
                        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                          <span>{bookCategory(book, language)}</span>
                          {year && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{year}</span>
                            </>
                          )}
                          {book.rating > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-[#E5B869]">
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
        </div>

        {/* Biography / about */}
        <aside className="lg:col-span-4">
          <section
            aria-labelledby="author-about-heading"
            className="rounded-3xl border border-[#E5DDD0] bg-white p-5 shadow-2xs dark:border-[#332228] dark:bg-[#1E1418] sm:p-6"
          >
            <h2
              id="author-about-heading"
              className="flex items-center gap-2 font-marathi-heading text-xl font-black text-stone-900 dark:text-[#FAF2E8]"
            >
              <Quote
                className="h-5 w-5 text-[#800020] dark:text-[#E5B869]"
                aria-hidden="true"
              />
              {tr(language, "परिचय", "परिचय", "Biography")}
            </h2>
            <p
              lang={language}
              className="mt-4 text-sm leading-relaxed text-stone-700 dark:text-stone-300 sm:text-[15px]"
            >
              {bioText}
            </p>

            <dl className="mt-5 divide-y divide-[#E5DDD0] border-t border-[#E5DDD0] text-xs dark:divide-[#332228] dark:border-[#332228]">
              {author.period && (
                <FactRow
                  icon={Calendar}
                  label={tr(language, "कालावधी", "कालावधी", "Period")}
                >
                  {author.period[language]}
                </FactRow>
              )}
              {author.genres && (
                <FactRow
                  icon={Feather}
                  label={tr(language, "साहित्य प्रकार", "साहित्य विधा", "Genres")}
                >
                  {author.genres[language]}
                </FactRow>
              )}
              {languagesLabel && (
                <FactRow icon={Globe} label={tr(language, "भाषा", "भाषाएँ", "Languages")}>
                  {languagesLabel}
                </FactRow>
              )}
              <FactRow
                icon={Library}
                label={tr(language, "पुस्तके", "पुस्तकें", "Books in catalogue")}
              >
                {formatBookCount(author.books.length, language)}
              </FactRow>
              {author.avgRating > 0 && (
                <FactRow
                  icon={Star}
                  label={tr(language, "सरासरी रेटिंग", "औसत रेटिंग", "Average rating")}
                >
                  {formatRating(author.avgRating, language)} / {formatDigits(5, language)}
                </FactRow>
              )}
            </dl>

            {author.photo && author.photoCredit && (
              <p className="mt-4 border-t border-dashed border-[#E5DDD0] pt-3 text-[10px] leading-relaxed text-stone-400 dark:border-[#332228] dark:text-stone-500">
                {tr(language, "छायाचित्र सौजन्य:", "चित्र सौजन्य:", "Photo credit:")}{" "}
                {author.photoCredit}
              </p>
            )}
          </section>
        </aside>
      </div>

      {/* ── More authors ─────────────────────────────────────────── */}
      {related.length > 0 && (
        <section
          aria-labelledby="related-authors-heading"
          className="mt-12 border-t border-[#E5DDD0] pt-8 dark:border-[#332228]"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="related-authors-heading"
                className="flex items-center gap-2 font-marathi-heading text-xl font-black text-stone-900 dark:text-[#FAF2E8]"
              >
                <Users
                  className="h-5 w-5 text-[#800020] dark:text-[#E5B869]"
                  aria-hidden="true"
                />
                {tr(language, "इतर लेखक", "अन्य लेखक", "More authors")}
              </h2>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 sm:text-[13px]">
                {tr(
                  language,
                  "आणखी साहित्यिकांचे संग्रह पहा",
                  "और साहित्यकारों के संग्रह देखें",
                  "Explore collections by more writers"
                )}
              </p>
            </div>
            <Link
              href={AUTHOR_INDEX_HREF}
              scroll={false}
              onClick={onBackClick}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#800020] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] dark:text-[#E5B869] dark:focus-visible:ring-[#E5B869]"
            >
              <span>{tr(language, "सर्व लेखक", "सभी लेखक", "All authors")}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul
            role="list"
            className="no-scrollbar mt-5 flex snap-x gap-4 overflow-x-auto pb-2 sm:gap-5"
          >
            {related.map((other) => {
              const otherName = other.name[language];
              return (
                <li key={other.slug} className="w-28 shrink-0 snap-start sm:w-36">
                  <Link
                    href={authorHref(other.slug)}
                    scroll={false}
                    onClick={onOpenAuthorClick}
                    className="group flex flex-col items-center rounded-2xl p-2 text-center outline-none transition-transform duration-200 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#800020] dark:focus-visible:ring-[#E5B869]"
                  >
                    <div className="relative aspect-square w-full max-w-[112px] sm:max-w-[132px]">
                      <AuthorAvatar
                        photo={other.photo}
                        accent={other.accent}
                        initialName={otherName}
                        alt=""
                        sizes="132px"
                        className="shadow-md ring-2 ring-white dark:ring-[#120B0D]"
                      />
                    </div>
                    <h3
                      lang={language}
                      className="mt-2.5 line-clamp-2 text-balance font-marathi-heading text-xs font-bold leading-snug text-stone-900 transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-sm"
                    >
                      {otherName}
                    </h3>
                    <p className="mt-0.5 text-[10px] font-semibold text-stone-500 dark:text-stone-400 sm:text-[11px]">
                      {formatBookCount(other.books.length, language)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Bottom back link */}
      <div className="mt-10 flex justify-center">
        <Link
          href={AUTHOR_INDEX_HREF}
          scroll={false}
          onClick={onBackClick}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#E5DDD0] bg-white px-5 py-2.5 text-xs font-bold text-stone-700 shadow-2xs transition-colors hover:border-[#800020] hover:text-[#800020] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-2 dark:border-[#332228] dark:bg-[#1E1418] dark:text-stone-200 dark:hover:border-[#E5B869] dark:hover:text-[#E5B869] dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{tr(language, "सर्व लेखक पहा", "सभी लेखक देखें", "Back to all authors")}</span>
        </Link>
      </div>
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
