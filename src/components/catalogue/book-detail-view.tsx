"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Share2,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import type { BookVolume } from "@/lib/book-api";
import type { BookReviewEntry } from "@/types/database";
import type { Language } from "@/lib/translations";
import { createBookReview } from "@/lib/actions/books";
import { hapticTap } from "@/lib/haptics";
import {
  InteractiveStars,
  StarGlyph,
  StarRating,
} from "@/components/catalogue/book-stars";
import {
  BookReviewsSection,
  ReviewComposerModal,
  type ReviewSubmission,
  type ReviewSubmitResult,
} from "@/components/catalogue/book-reviews-section";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

export interface BookDetailAuthor {
  slug: string;
  name: { mr: string; hi: string; en: string };
  photo?: string;
  photoCredit?: string;
  period?: { mr: string; hi: string; en: string };
  genres?: { mr: string; hi: string; en: string };
  bio?: { mr: string; hi: string; en: string };
  accent: [string, string];
  bookCount: number;
  isFallback: boolean;
}

type Availability = "available" | "issued" | "reference_only" | null | undefined;
type ShelfStatus = "want" | "reading" | "read";

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
const FOLLOW_STORAGE_KEY = "sn_followed_authors";
const READING_LIST_KEY = "sn_reading_list";

const SHELF_LABELS: Record<ShelfStatus, [string, string, string]> = {
  want: ["वाचायचे आहे", "पढ़ना है", "Want to Read"],
  reading: ["वाचत आहे", "पढ़ रहे हैं", "Currently Reading"],
  read: ["वाचले", "पढ़ लिया", "Read"],
};

const SHELF_ORDER: ShelfStatus[] = ["want", "reading", "read"];

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

function tr(language: Language, mr: string, hi: string, en: string): string {
  return language === "en" ? en : language === "hi" ? hi : mr;
}

function formatDigits(value: number | string, language: Language): string {
  const text = String(value);
  if (language === "en") return text;
  return text.replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)]);
}

function formatCount(value: number): string {
  return Math.round(value).toLocaleString("en-IN");
}

function formatRating(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  return String(Number(value.toFixed(2)));
}

function titleFor(book: BookVolume, language: Language): string {
  if (language === "en") return book.titleEn || book.titleMarathi || book.title;
  return book.titleMarathi || book.title;
}

function authorFor(book: BookVolume, language: Language): string {
  if (language === "en") return book.authorEn || book.author;
  return book.author;
}

function scriptLang(value: string, language: Language): string {
  if (/[\u0900-\u097F]/.test(value)) return language === "hi" ? "hi" : "mr";
  return "en";
}

function initialsOf(name: string): string {
  const words = name.normalize("NFC").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "ले";
  const first = Array.from(words[0])[0] ?? "";
  const second = words.length > 1 ? Array.from(words[1])[0] ?? "" : "";
  return `${first}${second}`;
}

function languageNameFor(language: BookVolume["language"], ui: Language): string {
  switch (language) {
    case "hi":
      return ui === "en" ? "Hindi" : "हिन्दी";
    case "sa":
      return ui === "en" ? "Sanskrit" : "संस्कृत";
    case "en":
      return ui === "en" ? "English" : ui === "hi" ? "अंग्रेज़ी" : "इंग्रजी";
    case "mr":
    default:
      return ui === "en" ? "Marathi" : "मराठी";
  }
}

function availabilityLabel(availability: Availability, language: Language): string {
  if (availability === "issued") {
    return tr(language, "सध्या वाचनासाठी उपलब्ध नाही", "अभी उपलब्ध नहीं", "Currently on loan");
  }
  if (availability === "reference_only") {
    return tr(
      language,
      "केवळ वाचनालयात पाहण्यासाठी",
      "केवल पुस्तकालय में देखने के लिए",
      "Reference only — read in the library"
    );
  }
  return tr(language, "वाचनालयात उपलब्ध", "पुस्तकालय में उपलब्ध", "Available in the library");
}

function readReadingList(): Record<string, ShelfStatus> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(READING_LIST_KEY) || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const result: Record<string, ShelfStatus> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (value === "want" || value === "reading" || value === "read") result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

function readFollowedAuthors(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FOLLOW_STORAGE_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/*  Share                                                              */
/* ------------------------------------------------------------------ */

function ShareControl({ title, className }: { title: string; className?: string }) {
  const { language } = useLanguage();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const flash = (next: "copied" | "failed") => {
    setStatus(next);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setStatus("idle"), 2400);
  };

  const copyLink = async (url: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        return true;
      }
    } catch {
      // Permission denied — fall through to the legacy copy path.
    }
    try {
      const area = document.createElement("textarea");
      area.value = url;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }
    const ok = await copyLink(url);
    flash(ok ? "copied" : "failed");
  };

  const label = tr(language, "हा ग्रंथ शेअर करा", "यह पुस्तक शेयर करें", "Share this book");

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={handleShare}
        aria-label={label}
        title={label}
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1E1915] transition-colors hover:bg-[#F1EFEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:text-[#FAF2E8] dark:hover:bg-[#2A1C21] dark:focus-visible:outline-[#E5B869]"
      >
        <Share2 className="h-[21px] w-[21px]" aria-hidden="true" />
      </button>
      <span
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none absolute right-0 top-full z-20 mt-1 whitespace-nowrap rounded-md bg-[#1E1915] px-2.5 py-1 text-[12px] font-medium text-white shadow-md transition-opacity duration-200 dark:bg-[#EDE4D3] dark:text-[#1E1915]",
          status === "idle" ? "opacity-0" : "opacity-100"
        )}
      >
        {status === "copied"
          ? tr(language, "लिंक कॉपी झाली!", "लिंक कॉपी हो गया!", "Link copied!")
          : status === "failed"
            ? tr(language, "लिंक कॉपी करता आली नाही", "लिंक कॉपी नहीं हो सका", "Could not copy the link")
            : ""}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Covers                                                             */
/* ------------------------------------------------------------------ */

function CoverArt({
  book,
  language,
  priority = false,
  sizes,
  className,
}: {
  book: BookVolume;
  language: Language;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = book.coverImage?.trim();
  const title = titleFor(book, language);

  return (
    <div
      className={cn(
        "relative aspect-[2/3] select-none overflow-hidden rounded-r-[6px] rounded-l-[3px] bg-[#EFECE8] shadow-[0_8px_22px_rgba(30,25,21,0.22)] dark:bg-[#1E1418]",
        className
      )}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt={title}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#800020] via-[#6B0F1A] to-[#3E0A12] p-3 text-center">
          <BookOpen className="h-5 w-5 text-[#E5B869]" aria-hidden="true" />
          <span
            lang={scriptLang(title, language)}
            className="line-clamp-4 font-marathi-heading text-[12px] font-bold leading-snug text-white/95"
          >
            {title}
          </span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Title block + rating summary                                       */
/* ------------------------------------------------------------------ */

function AuthorLine({
  name,
  language,
  href,
  className,
}: {
  name: string;
  language: Language;
  href: string | null;
  className?: string;
}) {
  const lang = scriptLang(name, language);
  const classes = cn(
    "gr-serif inline-block max-w-full text-[20px] font-normal leading-[1.4] text-[#1E1915] dark:text-[#FAF2E8]",
    className
  );

  if (!href) {
    return (
      <span lang={lang} className={classes}>
        {name}
      </span>
    );
  }

  return (
    <Link
      href={href}
      lang={lang}
      className={cn(
        classes,
        "rounded-sm underline-offset-4 decoration-[1.5px] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:focus-visible:outline-[#E5B869]"
      )}
    >
      {name}
    </Link>
  );
}

function RatingSummary({
  average,
  ratingsCount,
  reviewsCount,
  language,
  align = "start",
  className,
}: {
  average: number;
  ratingsCount: number;
  reviewsCount: number;
  language: Language;
  align?: "start" | "center";
  className?: string;
}) {
  const hasRatings = ratingsCount > 0;

  const counts = hasRatings
    ? language === "en"
      ? `${formatCount(ratingsCount)} ${ratingsCount === 1 ? "rating" : "ratings"} · ${formatCount(reviewsCount)} ${reviewsCount === 1 ? "review" : "reviews"}`
      : language === "hi"
        ? `${formatDigits(formatCount(ratingsCount), language)} रेटिंग · ${formatDigits(formatCount(reviewsCount), language)} समीक्षाएँ`
        : `${formatDigits(formatCount(ratingsCount), language)} रेटिंग्स · ${formatDigits(formatCount(reviewsCount), language)} अभिप्राय`
    : tr(language, "अजून कोणतेही रेटिंग नाही", "अभी कोई रेटिंग नहीं", "No ratings yet");

  return (
    <div
      className={cn(
        "flex flex-col gap-1.5",
        align === "center" ? "items-center" : "items-start",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <StarRating
          value={hasRatings ? average : 0}
          size={26}
          emptyFilled
          gapClassName="gap-0.5"
        />
        {hasRatings && (
          <span className="text-[26px] font-medium leading-none tracking-[-0.01em] text-[#1E1915] dark:text-[#FAF2E8]">
            {formatDigits(formatRating(average), language)}
          </span>
        )}
      </div>
      <div className="text-[14px] leading-[1.45] text-[#707070] dark:text-[#B8A699]">
        {counts}
      </div>
    </div>
  );
}

function TitleHead({
  title,
  titleLang,
  authorName,
  authorHref,
  language,
  average,
  ratingsCount,
  reviewsCount,
  variant,
}: {
  title: string;
  titleLang: string;
  authorName: string;
  authorHref: string | null;
  language: Language;
  average: number;
  ratingsCount: number;
  reviewsCount: number;
  variant: "desktop" | "mobile";
}) {
  if (variant === "mobile") {
    return (
      <div className="mt-5 flex flex-col items-center text-center">
        <h1
          lang={titleLang}
          className="gr-serif max-w-full break-words text-[30px] font-semibold leading-[1.22] text-[#1E1915] dark:text-[#FAF2E8]"
        >
          {title}
        </h1>
        <AuthorLine name={authorName} language={language} href={authorHref} className="mt-1" />
        <RatingSummary
          average={average}
          ratingsCount={ratingsCount}
          reviewsCount={reviewsCount}
          language={language}
          align="center"
          className="mt-4"
        />
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1
            lang={titleLang}
            className="gr-serif break-words text-[34px] font-semibold leading-[1.25] text-[#1E1915] dark:text-[#FAF2E8] xl:text-[36px] xl:leading-[46px]"
          >
            {title}
          </h1>
          <AuthorLine
            name={authorName}
            language={language}
            href={authorHref}
            className="mt-1"
          />
        </div>
        <ShareControl title={title} className="mt-1 shrink-0" />
      </div>
      <RatingSummary
        average={average}
        ratingsCount={ratingsCount}
        reviewsCount={reviewsCount}
        language={language}
        className="mt-3"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shelf button (local reading list) + request link                   */
/* ------------------------------------------------------------------ */

function ShelfButton({
  idPrefix,
  language,
  status,
  menuOpen,
  onMenuOpenChange,
  onSelect,
}: {
  idPrefix: string;
  language: Language;
  status: ShelfStatus | null;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
  onSelect: (status: ShelfStatus) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = `${idPrefix}-shelf-menu`;
  const active = status ?? "want";

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && wrapRef.current && !wrapRef.current.contains(target)) {
        onMenuOpenChange(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onMenuOpenChange(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, onMenuOpenChange]);

  const labelFor = (value: ShelfStatus) => tr(language, ...SHELF_LABELS[value]);

  return (
    <div ref={wrapRef} className="relative w-full">
      <div className="gr-wtr-btn flex h-11 w-full items-stretch overflow-hidden rounded-full">
        <button
          type="button"
          onClick={() => onSelect(active)}
          aria-label={labelFor(active)}
          className="flex h-full flex-1 cursor-pointer items-center justify-center px-4 text-[15px] font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white/85"
        >
          {labelFor(active)}
        </button>
        <button
          type="button"
          onClick={() => onMenuOpenChange(!menuOpen)}
          aria-label={tr(language, "वाचन-सूची पर्याय उघडा", "पठन-सूची विकल्प खोलें", "Choose a shelf")}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          className="flex h-full w-11 shrink-0 cursor-pointer items-center justify-center border-l border-white/25 text-white transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white/85"
        >
          <ChevronDown
            className={cn("h-4 w-4 transition-transform duration-200", menuOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      </div>

      {menuOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label={tr(language, "वाचन-सूची", "पठन-सूची", "Reading shelf")}
          className="absolute left-0 right-0 top-full z-30 mt-2 rounded-xl border border-[#D8D4CF] bg-[#FFFFFF] p-1.5 shadow-[0_12px_32px_rgba(30,25,21,0.18)] dark:border-[#3A2A2F] dark:bg-[#1E1418]"
        >
          {SHELF_ORDER.map((shelf) => {
            const selected = status === shelf;
            return (
              <button
                key={shelf}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  onSelect(shelf);
                  onMenuOpenChange(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#800020] dark:focus-visible:outline-[#E5B869]",
                  selected
                    ? "bg-[#F1EFEC] text-[#1E1915] dark:bg-[#2A1C21] dark:text-[#FAF2E8]"
                    : "text-[#1E1915] hover:bg-[#F4F4F4] dark:text-[#E3D5C9] dark:hover:bg-[#2A1C21]"
                )}
              >
                <span>{labelFor(shelf)}</span>
                {selected && (
                  <Check className="h-4 w-4 shrink-0 text-[#800020] dark:text-[#E5B869]" aria-hidden="true" />
                )}
              </button>
            );
          })}
          <div className="mt-1 border-t border-[#EFECE8] px-2 pb-1 pt-1.5 text-[11px] leading-[1.45] text-[#8C8781] dark:border-[#332228] dark:text-[#B8A699]">
            {tr(
              language,
              "फक्त तुमच्या ब्राउझरमध्ये जतन केले जाईल",
              "केवल आपके ब्राउज़र में सहेजा जाएगा",
              "Saved only in this browser"
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function RequestLink({ language }: { language: Language }) {
  return (
    <Link
      href="/contact"
      className="mt-3 flex h-11 w-full items-center justify-center rounded-full border-[1.5px] border-[#800020] px-4 text-center text-[15px] font-medium text-[#1E1915] transition-colors hover:bg-[#F3ECE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:border-[#E5B869] dark:text-[#FAF2E8] dark:hover:bg-[#26161B] dark:focus-visible:outline-[#E5B869]"
    >
      {tr(language, "ग्रंथ मागितले", "पुस्तक मँगवाएँ", "Request from library")}
    </Link>
  );
}

function RateWidget({ language, onRate }: { language: Language; onRate: (rating: number) => void }) {
  return (
    <div className="mt-6 flex flex-col items-center">
      <InteractiveStars
        value={0}
        onChange={onRate}
        size={28}
        label={tr(language, "या ग्रंथाला रेटिंग द्या", "इस पुस्तक को रेटिंग दें", "Rate this book")}
        gapClassName="gap-2"
      />
      <span className="mt-2 text-[13.5px] leading-[1.4] text-[#1E1915] dark:text-[#D5C2B4]">
        {tr(language, "या ग्रंथाला रेटिंग द्या", "इस पुस्तक को रेटिंग दें", "Rate this book")}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Clamped text with measured “Show more”                             */
/* ------------------------------------------------------------------ */

function ClampedText({
  text,
  lang,
  clampClass,
  textClassName,
  actionExtra,
}: {
  text: string;
  lang: string;
  clampClass: string;
  textClassName?: string;
  actionExtra?: ReactNode;
}) {
  const { language } = useLanguage();
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    if (expanded) return;
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      setOverflowing(el.scrollHeight > el.clientHeight + 2);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <div>
      <div className="relative">
        <p
          ref={ref}
          lang={lang}
          className={cn(
            "gr-review-text text-[15px] leading-[1.72] text-[#1E1915] dark:text-[#D5C2B4]",
            !expanded && clampClass,
            textClassName
          )}
        >
          {text}
        </p>
        {overflowing && !expanded && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 block h-7 bg-gradient-to-t from-[#FFFFFF] via-[#FFFFFF]/85 to-transparent dark:from-[#120B0D] dark:via-[#120B0D]/85"
          />
        )}
      </div>
      {(overflowing || expanded) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="inline-flex cursor-pointer items-center gap-1 rounded-sm text-[14px] font-semibold text-[#1E1915] hover:underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:text-[#FAF2E8] dark:focus-visible:outline-[#E5B869]"
          >
            {expanded
              ? tr(language, "कमी दाखवा", "कम दिखाएँ", "Show less")
              : tr(language, "अधिक दाखवा", "और दिखाएँ", "Show more")}
            <ChevronDown
              className={cn("h-4 w-4 transition-transform duration-200", expanded && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          {actionExtra}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Library facts strip (library equivalent of reader stats)           */
/* ------------------------------------------------------------------ */

function LibraryFactsStrip({
  availability,
  shelf,
  language,
}: {
  availability: Availability;
  shelf: string;
  language: Language;
}) {
  const available = availability !== "issued" && availability !== "reference_only";

  return (
    <div className="grid gap-4 py-6 sm:grid-cols-2 sm:gap-6">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
            available
              ? "bg-[#F3ECE3] text-[#800020] dark:bg-[#2A1C21] dark:text-[#E5B869]"
              : "bg-[#F4EFE6] text-[#7A5A2E] dark:bg-[#2A1C21] dark:text-[#E5B869]"
          )}
        >
          <BookOpen className="h-5 w-5" />
        </span>
        <span className="max-w-[230px] text-[13.5px] leading-[1.65] text-[#1E1915] dark:text-[#D5C2B4]">
          {availabilityLabel(availability, language)}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1EFEC] text-[#5B5550] dark:bg-[#2A1C21] dark:text-[#D5C2B4]"
        >
          <MapPin className="h-5 w-5" />
        </span>
        <span className="max-w-[230px] text-[13.5px] leading-[1.65] text-[#1E1915] dark:text-[#D5C2B4]">
          {shelf}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Book details accordion                                             */
/* ------------------------------------------------------------------ */

function BookDetails({
  book,
  availability,
  language,
}: {
  book: BookVolume;
  availability: Availability;
  language: Language;
}) {
  const [open, setOpen] = useState(false);
  const panelId = "book-details-panel";

  const rows: { label: string; value: string; lang?: string }[] = [];
  if (book.publisher) rows.push({ label: tr(language, "प्रकाशक", "प्रकाशक", "Publisher"), value: book.publisher });
  if (book.year && String(book.year) !== "—") {
    rows.push({
      label: tr(language, "प्रकाशन वर्ष", "प्रकाशन वर्ष", "First published"),
      value: formatDigits(String(book.year), language),
    });
  }
  rows.push({
    label: tr(language, "भाषा", "भाषा", "Language"),
    value: languageNameFor(book.language, language),
  });
  if (book.isbn) rows.push({ label: "ISBN", value: book.isbn });
  rows.push({
    label: tr(language, "वर्गीकरण क्रमांक", "वर्गीकरण क्रमांक", "Call number"),
    value: book.callNumber,
  });
  rows.push({ label: tr(language, "कप्पा", "शेल्फ", "Shelf"), value: book.shelf });
  rows.push({
    label: tr(language, "उपलब्धता", "उपलब्धता", "Availability"),
    value: availabilityLabel(availability, language),
  });

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => {
          hapticTap();
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        aria-controls={panelId}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-[14px] font-semibold text-[#1E1915] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:text-[#E3D5C9] dark:focus-visible:outline-[#E5B869]"
      >
        {tr(language, "ग्रंथाचे तपशील व आवृत्ती", "पुस्तक का विवरण और संस्करण", "Book details & editions")}
        <ChevronDown
          className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div id={panelId} className="overflow-hidden" aria-hidden={!open}>
          <dl className="mt-3 grid grid-cols-1 gap-x-10 gap-y-2.5 rounded-xl border border-[#E9E5E0] bg-[#F8F7F5] p-4 text-[13.5px] dark:border-[#332228] dark:bg-[#1E1418] sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label} className="flex min-w-0 flex-wrap gap-x-2">
                <dt className="shrink-0 text-[#707070] dark:text-[#B8A699]">{row.label}</dt>
                <dd className="min-w-0 break-words font-medium text-[#1E1915] dark:text-[#EDE4D3]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  About the author                                                   */
/* ------------------------------------------------------------------ */

function AuthorSection({
  author,
  language,
}: {
  author: BookDetailAuthor;
  language: Language;
}) {
  const [followed, setFollowed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const messageTimer = useRef<number | null>(null);

  useEffect(() => {
    setFollowed(readFollowedAuthors().includes(author.slug));
  }, [author.slug]);

  useEffect(() => {
    return () => {
      if (messageTimer.current) window.clearTimeout(messageTimer.current);
    };
  }, []);

  const displayName = author.name[language] || author.name.mr;
  const bio = author.bio?.[language]?.normalize("NFC").trim() || "";
  const period = author.period?.[language]?.trim() || "";
  const profileHref = author.isFallback
    ? null
    : `/catalogue?filter=authors&author=${encodeURIComponent(author.slug)}`;
  const showPhoto = Boolean(author.photo) && !avatarFailed;

  const announce = (message: string) => {
    setLiveMessage(message);
    if (messageTimer.current) window.clearTimeout(messageTimer.current);
    messageTimer.current = window.setTimeout(() => setLiveMessage(""), 2600);
  };

  const toggleFollow = () => {
    const nextFollowing = !followed;
    const current = readFollowedAuthors();
    const next = nextFollowing
      ? Array.from(new Set([...current, author.slug]))
      : current.filter((slug) => slug !== author.slug);
    try {
      window.localStorage.setItem(FOLLOW_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable — follow still works for this visit.
    }
    setFollowed(nextFollowing);
    announce(
      nextFollowing
        ? tr(
            language,
            `${displayName} यांना फॉलो केले`,
            `${displayName} को फ़ॉलो किया गया`,
            `Following ${displayName}`
          )
        : tr(
            language,
            `${displayName} यांना अनफॉलो केले`,
            `${displayName} को अनफ़ॉलो किया गया`,
            `Unfollowed ${displayName}`
          )
    );
  };

  const avatar = (
    <span
      aria-hidden="true"
      className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full"
      style={{
        backgroundImage: `linear-gradient(140deg, ${author.accent[1]} 0%, ${author.accent[0]} 100%)`,
      }}
    >
      {showPhoto ? (
        <Image
          src={author.photo!}
          alt=""
          fill
          sizes="64px"
          className="object-cover"
          onError={() => setAvatarFailed(true)}
        />
      ) : (
        <span className="font-marathi-heading text-[20px] font-bold text-[#FBF5EC]">
          {initialsOf(displayName)}
        </span>
      )}
    </span>
  );

  return (
    <section aria-labelledby="about-author-heading" className="mt-7">
      <h2
        id="about-author-heading"
        lang={language}
        className="gr-serif text-[20px] font-semibold leading-[1.3] text-[#1E1915] dark:text-[#FAF2E8] sm:text-[22px]"
      >
        {tr(language, "लेखकाविषयी", "लेखक के बारे में", "About the author")}
      </h2>

      <div className="mt-5 flex items-center gap-4">
        {profileHref ? (
          <Link
            href={profileHref}
            aria-label={displayName}
            className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:focus-visible:outline-[#E5B869]"
          >
            {avatar}
          </Link>
        ) : (
          avatar
        )}

        <div className="min-w-0 flex-1">
          {profileHref ? (
            <Link
              href={profileHref}
              className="gr-serif inline-block max-w-full break-words rounded-sm text-[18px] font-semibold leading-[1.35] text-[#1E1915] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:text-[#FAF2E8] dark:focus-visible:outline-[#E5B869]"
            >
              {displayName}
            </Link>
          ) : (
            <span className="gr-serif inline-block max-w-full break-words text-[18px] font-semibold leading-[1.35] text-[#1E1915] dark:text-[#FAF2E8]">
              {displayName}
            </span>
          )}
          <div className="mt-0.5 text-[13.5px] leading-[1.5] text-[#707070] dark:text-[#B8A699]">
            {tr(
              language,
              `${formatDigits(author.bookCount, language)} पुस्तके`,
              `${formatDigits(author.bookCount, language)} पुस्तकें`,
              `${author.bookCount} ${author.bookCount === 1 ? "book" : "books"}`
            )}
            {period ? <span> · {period}</span> : null}
          </div>
        </div>

        {!author.isFallback && (
          <button
            type="button"
            onClick={toggleFollow}
            aria-pressed={followed}
            className={cn(
              "inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-6 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:focus-visible:outline-[#E5B869]",
              followed
                ? "border border-[#CFCCC9] bg-transparent text-[#1E1915] hover:bg-[#F4F1ED] dark:border-[#4A383E] dark:text-[#FAF2E8] dark:hover:bg-[#2A1C21]"
                : "bg-[#1E1915] text-white hover:bg-[#39322D] dark:bg-[#E5B869] dark:text-[#1E1915] dark:hover:bg-[#F0CC8C]"
            )}
          >
            {followed
              ? tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")
              : tr(language, "फॉलो करा", "फ़ॉलो करें", "Follow")}
          </button>
        )}
      </div>

      {bio ? (
        <div className="mt-4">
          <ClampedText
            text={bio}
            lang={language}
            clampClass="line-clamp-2"
            actionExtra={
              profileHref ? (
                <Link
                  href={profileHref}
                  className="inline-flex items-center gap-0.5 rounded-sm text-[13.5px] font-semibold text-[#1E1915] underline decoration-[#800020] decoration-[1.5px] underline-offset-[5px] transition-colors hover:text-[#5C0017] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:text-[#FAF2E8] dark:decoration-[#C9A25A] dark:hover:text-[#F5D38A]"
                >
                  {tr(language, "लेखकाचे सर्व ग्रंथ", "लेखक की सभी पुस्तकें", "All books by this author")}
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : undefined
            }
          />
        </div>
      ) : (
        <p className="mt-4 text-[14px] leading-[1.7] text-[#4F4A45] dark:text-[#D5C2B4]">
          {tr(
            language,
            "या लेखकाची पुस्तके ग्रंथसूचीत पहा.",
            "इस लेखक की पुस्तकें सूची में देखें।",
            "Browse this author's books in the catalogue."
          )}{" "}
          <Link
            href={`/catalogue?query=${encodeURIComponent(author.name.mr)}`}
            className="font-semibold text-[#1E1915] underline decoration-[#800020] decoration-2 underline-offset-4 dark:text-[#FAF2E8] dark:decoration-[#C9A25A]"
          >
            {tr(language, "पुस्तके पहा", "पुस्तकें देखें", "View books")}
          </Link>
        </p>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </span>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Related books rail                                                 */
/* ------------------------------------------------------------------ */

function RelatedBooks({
  books,
  language,
  category,
  categoryLabel,
}: {
  books: BookVolume[];
  language: Language;
  category: string;
  categoryLabel: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [rail, setRail] = useState({ canLeft: false, canRight: false, pages: 1, active: 0 });

  const update = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const canLeft = el.scrollLeft > 4;
    const canRight = max > 4 && el.scrollLeft < max - 4;
    const pages = Math.max(1, Math.ceil(el.scrollWidth / Math.max(el.clientWidth, 1)));
    const active = max > 4 ? Math.round((el.scrollLeft / max) * (pages - 1)) : 0;
    setRail((prev) =>
      prev.canLeft === canLeft &&
      prev.canRight === canRight &&
      prev.pages === pages &&
      prev.active === active
        ? prev
        : { canLeft, canRight, pages, active }
    );
  }, []);

  useEffect(() => {
    update();
    const el = railRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [update, books.length]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * Math.max(el.clientWidth * 0.85, 200),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const similarHref = category ? `/catalogue?category=${encodeURIComponent(category)}` : "/catalogue";
  const heading = tr(language, "वाचकांना हेदेखील आवडले", "पाठकों को यह भी पसंद आया", "Readers also enjoyed");

  return (
    <section aria-labelledby="related-books-heading" className="mt-7">
      <div className="flex items-end justify-between gap-4">
        <h2
          id="related-books-heading"
          className="gr-serif text-[20px] font-semibold leading-[1.3] text-[#1E1915] dark:text-[#FAF2E8] sm:text-[22px]"
        >
          {language === "en" ? (
            <>
              Readers <em className="italic">also</em> enjoyed
            </>
          ) : (
            <span lang={language}>{heading}</span>
          )}
        </h2>

        {rail.pages > 1 && (
          <div className="hidden items-center gap-1.5 pb-1.5 lg:flex" aria-hidden="true">
            {Array.from({ length: rail.pages }).map((_, index) => (
              <span
                key={index}
                className={cn(
                  "h-[3px] w-5 rounded-full transition-colors",
                  index === rail.active
                    ? "bg-[#1E1915] dark:bg-[#FAF2E8]"
                    : "bg-[#D9D6D2] dark:bg-[#4A383E]"
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className="relative mt-4">
        <div
          ref={railRef}
          className="gr-rail -mx-1 flex snap-x snap-mandatory gap-6 overflow-x-auto px-1 pb-1"
        >
          {books.map((related) => {
            const title = titleFor(related, language);
            const author = authorFor(related, language);
            const hasRating = related.ratingsCount > 0 && related.rating > 0;
            return (
              <Link
                key={related.id}
                href={`/catalogue/${related.id}`}
                className="group w-[152px] shrink-0 snap-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#800020] dark:focus-visible:outline-[#E5B869] sm:w-[184px] lg:w-[calc((100%-4.5rem)/4)]"
              >
                <CoverArt
                  book={related}
                  language={language}
                  sizes="(max-width: 640px) 152px, (max-width: 1024px) 184px, 210px"
                  className="rounded-[4px] shadow-[0_3px_10px_rgba(30,25,21,0.16)] transition-transform duration-300 group-hover:-translate-y-0.5"
                />
                <div
                  lang={scriptLang(title, language)}
                  className="gr-serif mt-3 line-clamp-2 text-[17px] font-semibold leading-[1.3] text-[#1E1915] dark:text-[#FAF2E8]"
                >
                  {title}
                </div>
                <div
                  lang={scriptLang(author, language)}
                  className="mt-0.5 line-clamp-1 text-[13.5px] leading-[1.45] text-[#1E1915] dark:text-[#D5C2B4]"
                >
                  {author}
                </div>
                {hasRating && (
                  <div className="mt-1 flex items-center gap-1 text-[13px] leading-[1.4]">
                    <StarGlyph filled size={13} />
                    <span className="font-semibold text-[#1E1915] dark:text-[#FAF2E8]">
                      {formatDigits(formatRating(related.rating), language)}
                    </span>
                    <span className="text-[#707070] dark:text-[#B8A699]">
                      · {formatDigits(formatCount(related.ratingsCount), language)}
                    </span>
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {rail.canLeft && (
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            aria-label={tr(language, "मागील पुस्तके", "पिछली पुस्तकें", "Previous books")}
            className="gr-rail-arrow absolute -left-2 top-[calc((100%-84px)/2)] z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D8D4CF] bg-[#FFFFFF] text-[#1E1915] shadow-[0_2px_10px_rgba(30,25,21,0.2)] transition-colors hover:bg-[#F5F4F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:border-[#4A383E] dark:bg-[#1E1418] dark:text-[#FAF2E8] dark:hover:bg-[#2A1C21] dark:focus-visible:outline-[#E5B869]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        {rail.canRight && (
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            aria-label={tr(language, "पुढील पुस्तके", "अगली पुस्तकें", "Next books")}
            className="gr-rail-arrow absolute -right-2 top-[calc((100%-84px)/2)] z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#D8D4CF] bg-[#FFFFFF] text-[#1E1915] shadow-[0_2px_10px_rgba(30,25,21,0.2)] transition-colors hover:bg-[#F5F4F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:border-[#4A383E] dark:bg-[#1E1418] dark:text-[#FAF2E8] dark:hover:bg-[#2A1C21] dark:focus-visible:outline-[#E5B869]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <Link
        href={similarHref}
        aria-label={`${tr(language, "समान पुस्तके", "समान पुस्तकें", "All similar books")} — ${categoryLabel}`}
        className="mt-5 inline-flex h-11 w-full items-center justify-center gap-1 rounded-full border border-[#5F5B57] text-[14px] font-semibold text-[#1E1915] transition-colors hover:bg-[#F5F4F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:border-[#8A7A72] dark:text-[#FAF2E8] dark:hover:bg-[#1E1418] dark:focus-visible:outline-[#E5B869] lg:mt-4 lg:h-auto lg:w-auto lg:rounded-sm lg:border-0 lg:px-0 lg:hover:bg-transparent lg:hover:underline lg:underline-offset-4 lg:dark:hover:bg-transparent"
      >
        {tr(language, "समान पुस्तके", "समान पुस्तकें", "All similar books")}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Main view                                                          */
/* ------------------------------------------------------------------ */

export interface BookDetailViewProps {
  book: BookVolume;
  author: BookDetailAuthor;
  relatedBooks: BookVolume[];
  initialReviews: BookReviewEntry[];
  initialRatingsCount: number;
  initialAverageRating: number;
  hasDescription: boolean;
  availability?: Availability;
}

export function BookDetailView({
  book,
  author,
  relatedBooks,
  initialReviews,
  initialRatingsCount,
  initialAverageRating,
  hasDescription,
  availability,
}: BookDetailViewProps) {
  const { language } = useLanguage();

  const [reviewState, setReviewState] = useState({
    reviews: initialReviews,
    ratingsCount: initialRatingsCount,
    averageRating: initialAverageRating,
  });
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerRating, setComposerRating] = useState(0);
  const [highlightReviewId, setHighlightReviewId] = useState<string | null>(null);

  const [shelf, setShelf] = useState<ShelfStatus | null>(null);
  const [shelfMenu, setShelfMenu] = useState<"mobile" | "desktop" | null>(null);

  useEffect(() => {
    setShelf(readReadingList()[book.id] ?? null);
  }, [book.id]);

  const selectShelf = useCallback(
    (next: ShelfStatus) => {
      setShelf(next);
      const list = readReadingList();
      list[book.id] = next;
      try {
        window.localStorage.setItem(READING_LIST_KEY, JSON.stringify(list));
      } catch {
        // Storage unavailable — selection still holds for this visit.
      }
    },
    [book.id]
  );

  const title = titleFor(book, language);
  const titleLang = scriptLang(title, language);
  const authorName = author.name[language] || author.name.mr || book.author;
  const authorHref = author.isFallback
    ? null
    : `/catalogue?filter=authors&author=${encodeURIComponent(author.slug)}`;
  const categoryLabel = language === "en" ? book.categoryEn || book.category : book.category;

  // Live reader ratings are authoritative; the seeded catalogue aggregate is
  // only used when no reader rows exist yet.
  const hasLiveRatings = reviewState.ratingsCount > 0;
  const displayCount = hasLiveRatings ? reviewState.ratingsCount : book.ratingsCount;
  const displayAverage = hasLiveRatings ? reviewState.averageRating : book.rating;
  const reviewsCount = reviewState.reviews.length;

  const description = hasDescription
    ? (book.descriptionMarathi || book.description || "").normalize("NFC").trim()
    : "";

  const openComposer = useCallback((rating?: number) => {
    setComposerRating(rating && rating >= 1 && rating <= 5 ? rating : 0);
    setComposerOpen(true);
  }, []);

  const closeComposer = useCallback(() => setComposerOpen(false), []);

  const handleSubmitReview = useCallback(
    async (input: ReviewSubmission): Promise<ReviewSubmitResult> => {
      const result = await createBookReview({
        bookId: book.id,
        reviewerName: input.name,
        rating: input.rating,
        comment: input.comment,
      });
      if (!result.ok) {
        return { ok: false, error: result.error };
      }

      const saved = result.review;
      setReviewState((previous) => {
        const reviews = [saved, ...previous.reviews.filter((entry) => entry.id !== saved.id)];
        const nextCount = previous.ratingsCount + 1;
        const nextTotal = previous.averageRating * previous.ratingsCount + saved.rating;
        return {
          reviews,
          ratingsCount: nextCount,
          averageRating: nextCount > 0 ? nextTotal / nextCount : 0,
        };
      });
      setHighlightReviewId(saved.id);
      window.setTimeout(() => {
        document.getElementById(`review-${saved.id}`)?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
      return { ok: true };
    },
    [book.id]
  );

  const yearLabel = book.year && String(book.year) !== "—" ? String(book.year) : "";
  const metaLineOne = [languageNameFor(book.language, language), book.publisher]
    .filter(Boolean)
    .join(" · ");
  const metaLineTwo = yearLabel
    ? tr(
        language,
        `प्रथम प्रकाशन: ${formatDigits(yearLabel, language)}`,
        `प्रथम प्रकाशन: ${formatDigits(yearLabel, language)}`,
        `First published ${yearLabel}`
      )
    : "";

  const shelfButton = (idPrefix: "m" | "d") => (
    <ShelfButton
      idPrefix={idPrefix}
      language={language}
      status={shelf}
      menuOpen={shelfMenu === (idPrefix === "m" ? "mobile" : "desktop")}
      onMenuOpenChange={(open) =>
        setShelfMenu(open ? (idPrefix === "m" ? "mobile" : "desktop") : null)
      }
      onSelect={selectShelf}
    />
  );

  return (
    <>
      <div className="gr-page mx-auto w-full max-w-[1320px] px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {/* ---------- Mobile hero (cover → title → rating → actions) ---------- */}
        <div className="lg:hidden">
          <div className="relative flex justify-center px-10 pt-2">
            <CoverArt
              book={book}
              language={language}
              priority
              sizes="(max-width: 1024px) 152px, 210px"
              className="w-[152px]"
            />
            <ShareControl title={title} className="absolute right-0 top-0" />
          </div>

          <TitleHead
            variant="mobile"
            title={title}
            titleLang={titleLang}
            authorName={authorName}
            authorHref={authorHref}
            language={language}
            average={displayAverage}
            ratingsCount={displayCount}
            reviewsCount={reviewsCount}
          />

          <div className="mx-auto mt-5 max-w-[430px]">
            {shelfButton("m")}
            <RequestLink language={language} />
          </div>

          <RateWidget language={language} onRate={openComposer} />
        </div>

        {/* ---------- Desktop grid: sticky cover column + content ---------- */}
        <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-x-14 xl:grid-cols-[255px_minmax(0,1fr)] xl:gap-x-[97px]">
          <aside className="hidden lg:sticky lg:top-6 lg:flex lg:flex-col lg:self-start">
            <CoverArt
              book={book}
              language={language}
              priority
              sizes="(min-width: 1280px) 209px, 190px"
              className="mx-auto w-[190px] xl:w-[209px]"
            />
            <div className="mt-5">
              {shelfButton("d")}
              <RequestLink language={language} />
            </div>
            <RateWidget language={language} onRate={openComposer} />
          </aside>

          <div className="min-w-0">
            <div className="hidden lg:block">
              <TitleHead
                variant="desktop"
                title={title}
                titleLang={titleLang}
                authorName={authorName}
                authorHref={authorHref}
                language={language}
                average={displayAverage}
                ratingsCount={displayCount}
                reviewsCount={reviewsCount}
              />
            </div>

            {/* Description */}
            {description && (
              <div className="mt-5">
                <ClampedText
                  text={description}
                  lang={scriptLang(description, language)}
                  clampClass="line-clamp-2"
                  textClassName="text-[15.5px]"
                />
              </div>
            )}

            {/* Genres */}
            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2 text-[14px] leading-[1.5]">
              <span className="text-[#707070] dark:text-[#B8A699]">
                {tr(language, "शैली", "शैली", "Genres")}
              </span>
              <Link
                href={`/catalogue?category=${encodeURIComponent(book.category)}`}
                className="gr-genre-link rounded-sm font-medium text-[#1E1915] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#800020] dark:text-[#FAF2E8] dark:focus-visible:outline-[#E5B869]"
              >
                {categoryLabel}
              </Link>
              <Link
                href={`/catalogue?category=${encodeURIComponent(book.category)}`}
                aria-label={tr(
                  language,
                  `${categoryLabel} शैलीतील अधिक ग्रंथ`,
                  `${categoryLabel} शैली की अधिक पुस्तकें`,
                  `More books in ${categoryLabel}`
                )}
                className="gr-genre-link rounded-sm font-medium text-[#1E1915] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#800020] dark:text-[#FAF2E8] dark:focus-visible:outline-[#E5B869]"
              >
                …{tr(language, "आणखी", "और", "more")}
              </Link>
            </div>

            {/* Meta lines */}
            <div className="mt-4 space-y-1.5 text-[14px] leading-[1.55] text-[#1E1915] dark:text-[#D5C2B4]">
              {metaLineOne && <div>{metaLineOne}</div>}
              {metaLineTwo && <div>{metaLineTwo}</div>}
            </div>

            <BookDetails book={book} availability={availability} language={language} />

            {/* Library facts strip (availability + shelf) */}
            <div className="mt-7 border-t border-[#D8D4CF] dark:border-[#332228]" />
            <LibraryFactsStrip availability={availability} shelf={book.shelf} language={language} />
            <div className="border-t border-[#D8D4CF] dark:border-[#332228]" />

            {/* About the author */}
            <AuthorSection author={author} language={language} />

            {/* Readers also enjoyed */}
            {relatedBooks.length > 0 && (
              <>
                <div className="mt-8 border-t border-[#D8D4CF] dark:border-[#332228]" />
                <RelatedBooks
                  books={relatedBooks}
                  language={language}
                  category={book.category}
                  categoryLabel={categoryLabel}
                />
              </>
            )}

            {/* Ratings & Reviews */}
            <BookReviewsSection
              reviews={reviewState.reviews}
              ratingsCount={displayCount}
              averageRating={displayAverage}
              hasReaderRatings={displayCount > 0}
              highlightReviewId={highlightReviewId}
              onWriteReview={openComposer}
            />
          </div>
        </div>
      </div>

      <ReviewComposerModal
        open={composerOpen}
        initialRating={composerRating}
        bookTitle={title}
        bookAuthor={authorName}
        onClose={closeComposer}
        onSubmit={handleSubmitReview}
      />
    </>
  );
}
