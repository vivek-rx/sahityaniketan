"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Link from "next/link";
import {
  ChevronDown,
  Loader2,
  MessageSquare,
  ThumbsUp,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import type { BookReviewEntry } from "@/types/database";
import type { Language } from "@/lib/translations";
import { cleanReviewerName, REVIEWER_NAME_MAX } from "@/lib/review-identity";
import { InteractiveStars, StarRating } from "@/components/catalogue/book-stars";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

const MONTHS: Record<Language, string[]> = {
  mr: [
    "जानेवारी",
    "फेब्रुवारी",
    "मार्च",
    "एप्रिल",
    "मे",
    "जून",
    "जुलै",
    "ऑगस्ट",
    "सप्टेंबर",
    "ऑक्टोबर",
    "नोव्हेंबर",
    "डिसेंबर",
  ],
  hi: [
    "जनवरी",
    "फ़रवरी",
    "मार्च",
    "अप्रैल",
    "मई",
    "जून",
    "जुलाई",
    "अगस्त",
    "सितंबर",
    "अक्तूबर",
    "नवंबर",
    "दिसंबर",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

const FOLLOWED_REVIEWERS_KEY = "sn_followed_reviewers";
const LIKED_REVIEWS_KEY = "sn_liked_reviews";

function tr(language: Language, mr: string, hi: string, en: string): string {
  return language === "en" ? en : language === "hi" ? hi : mr;
}

function formatDigits(value: number | string, language: Language): string {
  const text = String(value);
  if (language === "en") return text;
  return text.replace(/\d/g, (digit) => DEVANAGARI_DIGITS[Number(digit)]);
}

function formatDate(iso: string, language: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = formatDigits(date.getDate(), language);
  const year = formatDigits(date.getFullYear(), language);
  return `${day} ${MONTHS[language][date.getMonth()]} ${year}`;
}

function reviewerKey(name: string): string {
  return name.normalize("NFC").trim().toLowerCase();
}

const AVATAR_BGS = [
  "#7A2E3A",
  "#3E5C7A",
  "#4B6B4F",
  "#7A5A2E",
  "#5A3E6E",
  "#2F6468",
];

function nameHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function initialsOf(name: string): string {
  const words = name.normalize("NFC").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "वा";
  const first = Array.from(words[0])[0] ?? "";
  const second = words.length > 1 ? Array.from(words[1])[0] ?? "" : "";
  return `${first}${second}`;
}

function readStringArray(key: string): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Storage can be unavailable (private mode/quota) — state still works.
  }
}

/* ------------------------------------------------------------------ */
/*  Rating distribution (used in the summary + histogram)              */
/* ------------------------------------------------------------------ */

function averageOf(reviews: BookReviewEntry[]): number {
  const rated = reviews.filter((r) => r.rating >= 1 && r.rating <= 5);
  if (!rated.length) return 0;
  return rated.reduce((sum, r) => sum + r.rating, 0) / rated.length;
}

/* ------------------------------------------------------------------ */
/*  Write-a-review dialog                                              */
/* ------------------------------------------------------------------ */

export interface ReviewSubmission {
  name: string;
  rating: number;
  comment: string;
}

export type ReviewSubmitResult = { ok: true } | { ok: false; error?: string };

function ReviewComposerModal({
  open,
  initialRating,
  bookTitle,
  bookAuthor,
  onClose,
  onSubmit,
}: {
  open: boolean;
  initialRating: number;
  bookTitle: string;
  bookAuthor: string;
  onClose: () => void;
  onSubmit: (input: ReviewSubmission) => Promise<ReviewSubmitResult>;
}) {
  const { language } = useLanguage();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(initialRating || 0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Reset the form every time the dialog opens (or a star was pre-picked).
  useEffect(() => {
    if (!open) return;
    setName("");
    setRating(initialRating || 0);
    setComment("");
    setError("");
    setSubmitting(false);
  }, [open, initialRating]);

  // Focus management, Escape to close, Tab trap, scroll lock.
  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = (document.activeElement as HTMLElement) || null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = cleanReviewerName(name);
    const cleanComment = comment.normalize("NFC").trim();

    if (!cleanName) {
      setError(tr(language, "कृपया तुमचे नाव लिहा.", "कृपया अपना नाम लिखें।", "Please enter your name."));
      nameInputRef.current?.focus();
      return;
    }
    if (rating < 1 || rating > 5) {
      setError(tr(language, "कृपया स्टार रेटिंग निवडा.", "कृपया स्टार रेटिंग चुनें।", "Please choose a star rating."));
      return;
    }
    if (cleanComment.length < 2) {
      setError(tr(language, "कृपया तुमचा अभिप्राय लिहा.", "कृपया अपनी समीक्षा लिखें।", "Please write your review."));
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const result = await onSubmit({ name: cleanName, rating, comment: cleanComment });
      if (!result.ok) {
        setError(
          tr(
            language,
            "अभिप्राय नोंदवता आला नाही. कृपया पुन्हा प्रयत्न करा.",
            "समीक्षा सहेजी नहीं जा सकी। कृपया फिर से प्रयास करें।",
            "The review could not be saved. Please try again."
          )
        );
        return;
      }
      onClose();
    } catch {
      setError(
        tr(
          language,
          "अभिप्राय नोंदवता आला नाही. कृपया पुन्हा प्रयत्न करा.",
          "समीक्षा सहेजी नहीं जा सकी। कृपया फिर से प्रयास करें।",
          "The review could not be saved. Please try again."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label={tr(language, "बंद करा", "बंद करें", "Close")}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px]"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-composer-title"
        className="relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-[#E6E2DD] bg-[#FFFFFF] shadow-2xl dark:border-[#332228] dark:bg-[#1E1418] sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#E6E2DD] px-5 py-4 dark:border-[#332228] sm:px-6">
          <div className="min-w-0">
            <h2
              id="review-composer-title"
              className="gr-serif text-[22px] font-semibold leading-tight text-[#1E1915] dark:text-[#FAF2E8]"
              lang={language}
            >
              {tr(language, "अभिप्राय लिहा", "समीक्षा लिखें", "Write a Review")}
            </h2>
            <p
              lang={language === "en" ? "mr" : language}
              className="mt-1 line-clamp-1 text-[13.5px] text-[#707070] dark:text-[#B8A699]"
            >
              {bookTitle} · {bookAuthor}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr(language, "बंद करा", "बंद करें", "Close")}
            className="-mr-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4F4A45] transition-colors hover:bg-[#F1EFEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] dark:text-[#D5C2B4] dark:hover:bg-[#2A1C21]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6"
        >
          {/* Rating */}
          <div>
            <span className="block text-[13.5px] font-semibold text-[#1E1915] dark:text-[#FAF2E8]">
              {tr(language, "तुमचे रेटिंग *", "आपकी रेटिंग *", "Your rating *")}
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <InteractiveStars
                value={rating}
                onChange={setRating}
                size={34}
                label={tr(language, "स्टार रेटिंग निवडा", "स्टार रेटिंग चुनें", "Choose a star rating")}
                gapClassName="gap-1"
              />
              <span className="text-[13.5px] font-medium text-[#707070] dark:text-[#D5C2B4]" aria-live="polite">
                {rating > 0
                  ? tr(
                      language,
                      `${formatDigits(rating, language)} / ५ स्टार`,
                      `${formatDigits(rating, language)} / ५ स्टार`,
                      `${rating} / 5 stars`
                    )
                  : tr(language, "स्टार निवडा", "स्टार चुनें", "Select a rating")}
              </span>
            </div>
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="review-composer-name"
              className="block text-[13.5px] font-semibold text-[#1E1915] dark:text-[#FAF2E8]"
            >
              {tr(language, "तुमचे नाव *", "आपका नाम *", "Your name *")}
            </label>
            <input
              ref={nameInputRef}
              id="review-composer-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={REVIEWER_NAME_MAX}
              autoComplete="name"
              aria-required="true"
              placeholder={tr(language, "उदा. राहुल जोशी", "उदा. राहुल जोशी", "e.g. Rahul Joshi")}
              className="mt-1.5 w-full rounded-lg border border-[#CFCCC9] bg-[#FFFFFF] px-3.5 py-2.5 text-[15px] text-[#1E1915] outline-none transition-colors placeholder:text-[#8C8781] focus:border-[#3F8363] focus:ring-2 focus:ring-[#3F8363]/25 dark:border-[#4A383E] dark:focus:border-[#E5B869] dark:focus:ring-[#E5B869]/25"
            />
          </div>

          {/* Review text */}
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="review-composer-comment"
                className="block text-[13.5px] font-semibold text-[#1E1915] dark:text-[#FAF2E8]"
              >
                {tr(language, "तुमचा अभिप्राय *", "आपकी समीक्षा *", "Your review *")}
              </label>
              <span className="text-[12px] text-[#8C8781] dark:text-[#B8A699]">
                {formatDigits(comment.length, language)} / २०००
              </span>
            </div>
            <textarea
              id="review-composer-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value.slice(0, 2000))}
              rows={5}
              aria-required="true"
              placeholder={tr(
                language,
                "हा ग्रंथ तुम्हाला कसा वाटला? तुमचे मत लिहा...",
                "यह पुस्तक आपको कैसा लगा? अपने विचार लिखें...",
                "What did you think of this book? Share your thoughts..."
              )}
              className="mt-1.5 w-full resize-y rounded-lg border border-[#CFCCC9] bg-[#FFFFFF] px-3.5 py-2.5 text-[15px] leading-[1.65] text-[#1E1915] outline-none transition-colors placeholder:text-[#8C8781] focus:border-[#3F8363] focus:ring-2 focus:ring-[#3F8363]/25 dark:border-[#4A383E] dark:focus:border-[#E5B869] dark:focus:ring-[#E5B869]/25"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#E7B8B0] bg-[#FDF2F0] px-3.5 py-2.5 text-[13.5px] font-medium text-[#9B2C1F] dark:border-[#6B2A2A] dark:bg-[#2B1416] dark:text-[#F4B4A8]"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-5 text-[14.5px] font-semibold text-[#1E1915] transition-colors hover:bg-[#F1EFEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] dark:text-[#FAF2E8] dark:hover:bg-[#2A1C21]"
            >
              {tr(language, "रद्द करा", "रद्द करें", "Cancel")}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1E1915] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#39322D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#EDE4D3] dark:text-[#1E1915] dark:hover:bg-[#FAF2E8]"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitting
                ? tr(language, "नोंदवत आहे...", "सहेजा जा रहा है...", "Posting...")
                : tr(language, "अभिप्राय प्रकाशित करा", "समीक्षा प्रकाशित करें", "Publish review")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Ratings & Reviews section                                          */
/* ------------------------------------------------------------------ */

type SortOrder = "newest" | "highest" | "lowest";

export function BookReviewsSection({
  reviews,
  ratingsCount,
  averageRating,
  hasReaderRatings,
  highlightReviewId,
  onWriteReview,
}: {
  reviews: BookReviewEntry[];
  ratingsCount: number;
  averageRating: number;
  hasReaderRatings: boolean;
  highlightReviewId?: string | null;
  onWriteReview: (rating?: number) => void;
}) {
  const { language } = useLanguage();
  const [sort, setSort] = useState<SortOrder>("newest");
  const [pendingRating, setPendingRating] = useState(0);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [followedReviewers, setFollowedReviewers] = useState<string[]>([]);
  const [likedReviews, setLikedReviews] = useState<string[]>([]);

  useEffect(() => {
    setFollowedReviewers(readStringArray(FOLLOWED_REVIEWERS_KEY));
    setLikedReviews(readStringArray(LIKED_REVIEWS_KEY));
  }, []);

  const sorted = useMemo(() => {
    const copy = [...reviews];
    const time = (r: BookReviewEntry) => {
      const t = new Date(r.created_at).getTime();
      return Number.isFinite(t) ? t : 0;
    };
    if (sort === "highest") {
      copy.sort((a, b) => b.rating - a.rating || time(b) - time(a));
    } else if (sort === "lowest") {
      copy.sort((a, b) => a.rating - b.rating || time(b) - time(a));
    } else {
      copy.sort((a, b) => time(b) - time(a));
    }
    return copy;
  }, [reviews, sort]);

  const reviewCountByPerson = useMemo(() => {
    const counts = new Map<string, number>();
    for (const review of reviews) {
      const key = reviewerKey(review.reviewer_name);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [reviews]);

  const distribution = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const review of reviews) {
      if (review.rating >= 1 && review.rating <= 5) counts[review.rating - 1] += 1;
    }
    return counts;
  }, [reviews]);

  const toggleFollowReviewer = (name: string) => {
    const key = reviewerKey(name);
    setFollowedReviewers((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      writeStringArray(FOLLOWED_REVIEWERS_KEY, next);
      return next;
    });
  };

  const toggleLike = (id: string) => {
    setLikedReviews((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      writeStringArray(LIKED_REVIEWS_KEY, next);
      return next;
    });
  };

  const toggleExpanded = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section
      id="ratings-reviews"
      aria-labelledby="ratings-reviews-heading"
      className="mt-6 scroll-mt-6 border-t border-[#D8D4CF] pt-6 dark:border-[#332228]"
    >
      <h2
        id="ratings-reviews-heading"
        className="gr-serif text-[26px] font-semibold leading-[1.25] text-[#1E1915] dark:text-[#FAF2E8] lg:text-[28px]"
        lang={language}
      >
        {tr(language, "रेटिंग व अभिप्राय", "रेटिंग और समीक्षाएँ", "Ratings & Reviews")}
      </h2>

      {/* CTA: What do you think? */}
      <div className="mt-6 flex flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="mb-4 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#D9D6D2] text-[#8E8983] dark:bg-[#2A1C21] dark:text-[#B8A699]"
        >
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5.5 20c.7-3.1 3.3-5 6.5-5s5.8 1.9 6.5 5" />
            <path d="M3.5 5.5c2-1.4 4.6-1.8 7-1.2M20.5 5.5c-2-1.4-4.6-1.8-7-1.2" opacity=".55" />
          </svg>
        </div>
        <h3
          className="gr-serif text-balance text-[28px] font-semibold leading-[1.2] text-[#1E1915] dark:text-[#FAF2E8] lg:text-[34px]"
          lang={language}
        >
          {tr(language, "तुम्हाला काय वाटते?", "आपको क्या लगता है?", "What do you think?")}
        </h3>

        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-7">
          <div className="flex flex-col items-center gap-1.5">
            <InteractiveStars
              value={pendingRating}
              onChange={setPendingRating}
              size={34}
              label={tr(language, "या ग्रंथाला रेटिंग द्या", "इस पुस्तक को रेटिंग दें", "Rate this book")}
              gapClassName="gap-1.5"
            />
            <span className="text-[13.5px] text-[#1E1915] dark:text-[#D5C2B4]">
              {pendingRating > 0
                ? tr(
                    language,
                    `${formatDigits(pendingRating, language)} स्टार निवडले`,
                    `${formatDigits(pendingRating, language)} स्टार चुने`,
                    `${pendingRating} star${pendingRating === 1 ? "" : "s"} selected`
                  )
                : tr(language, "या ग्रंथाला रेटिंग द्या", "इस पुस्तक को रेटिंग दें", "Rate this book")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onWriteReview(pendingRating || undefined)}
            className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-[#1E1915] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#39322D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] dark:bg-[#EDE4D3] dark:text-[#1E1915] dark:hover:bg-[#FAF2E8]"
            lang={language}
          >
            {tr(language, "अभिप्राय लिहा", "समीक्षा लिखें", "Write a Review")}
          </button>
        </div>
      </div>

      {/* Library note in the slot Goodreads uses for "Friends & Following" */}
      <div className="mt-9">
        <h3
          className="gr-serif text-[20px] font-semibold leading-[1.3] text-[#1E1915] dark:text-[#FAF2E8]"
          lang={language}
        >
          {tr(language, "वाचक समुदाय", "पाठक समुदाय", "Reader community")}
        </h3>
        <div className="mt-3 rounded-xl bg-[#F4F4F4] px-5 py-4 text-[14px] leading-[1.65] text-[#4F4A45] dark:bg-[#1E1418] dark:text-[#D5C2B4]">
          {hasReaderRatings ? (
            <p className="!m-0 !max-w-none !text-[14px] !leading-[1.65]">
              {tr(
                language,
                `या ग्रंथाला आतापर्यंत ${formatDigits(ratingsCount, language)} वाचकांनी रेटिंग दिलेली आहे — सरासरी ${formatDigits(averageRating.toFixed(1), language)} / ५. तुमचाही अभिप्राय नोंदवा.`,
                `इस पुस्तक को अब तक ${formatDigits(ratingsCount, language)} पाठकों ने रेटिंग दी है — औसत ${formatDigits(averageRating.toFixed(1), language)} / ५. अपनी समीक्षा भी जोड़ें.`,
                `${formatDigits(ratingsCount, language)} reader${ratingsCount === 1 ? " has" : "s have"} rated this book — averaging ${averageRating.toFixed(1)} / 5. Add your own review.`
              )}{" "}
            </p>
          ) : (
            <p className="!m-0 !max-w-none !text-[14px] !leading-[1.65]">
              {tr(
                language,
                "हा ग्रंथ साहित्य निकेतन ग्रंथालयात उपलब्ध आहे. वाचनासाठी किंवा अधिक माहितीसाठी ग्रंथपालांशी संपर्क साधा.",
                "यह पुस्तक साहित्य निकेतन पुस्तकालय में उपलब्ध है। पढ़ने या अधिक जानकारी के लिए पुस्तकालय से संपर्क करें।",
                "This book is available at Sahitya Niketan Library. Reach out to the librarians to read it or ask for details."
              )}{" "}
              <Link
                href="/contact"
                className="font-semibold text-[#1E1915] underline decoration-[#409970] decoration-2 underline-offset-4 hover:text-[#1E6B4D] dark:text-[#FAF2E8] dark:decoration-[#C9A25A]"
              >
                {tr(language, "संपर्क साधा", "संपर्क करें", "Contact the library")}
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* Community reviews */}
      <div id="community-reviews" className="mt-8 scroll-mt-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h3
              className="gr-serif text-[20px] font-semibold leading-[1.3] text-[#1E1915] dark:text-[#FAF2E8]"
              lang={language}
            >
              {tr(language, "वाचक अभिप्राय", "पाठक समीक्षाएँ", "Community Reviews")}
            </h3>
            {reviews.length > 0 && (
              <p className="mt-1 text-[13.5px] text-[#707070] dark:text-[#D5C2B4]">
                {tr(
                  language,
                  `एकूण ${formatDigits(reviews.length, language)} पैकी १–${formatDigits(reviews.length, language)} अभिप्राय`,
                  `कुल ${formatDigits(reviews.length, language)} में से १–${formatDigits(reviews.length, language)} समीक्षाएँ`,
                  reviews.length === 1
                    ? "Showing 1 review"
                    : `Showing 1–${reviews.length} of ${reviews.length} reviews`
                )}
              </p>
            )}
          </div>

          {reviews.length > 0 && (
            <label className="inline-flex items-center gap-2 text-[13px] text-[#707070] dark:text-[#D5C2B4]">
              <span>{tr(language, "क्रम", "क्रम", "Sort")}</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOrder)}
                aria-label={tr(language, "अभिप्रायांचा क्रम", "समीक्षाओं का क्रम", "Sort reviews")}
                className="h-9 cursor-pointer rounded-lg border border-[#CFCCC9] bg-[#FFFFFF] px-3 pr-8 text-[13.5px] font-semibold text-[#1E1915] outline-none focus:border-[#3F8363] dark:border-[#4A383E] dark:text-[#FAF2E8]"
              >
                <option value="newest">{tr(language, "नवीनतम", "नवीनतम", "Newest")}</option>
                <option value="highest">{tr(language, "सर्वाधिक स्टार", "सर्वाधिक स्टार", "Highest rated")}</option>
                <option value="lowest">{tr(language, "सर्वात कमी स्टार", "सबसे कम स्टार", "Lowest rated")}</option>
              </select>
            </label>
          )}
        </div>

        {reviews.length > 0 && hasReaderRatings && (
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-5" aria-hidden="true">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = distribution[star - 1];
              const pct = ratingsCount > 0 ? Math.round((count / ratingsCount) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-[12px] text-[#707070] dark:text-[#B8A699]">
                  <span className="w-3 text-right font-semibold">{formatDigits(star, language)}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E6E2DD] dark:bg-[#332228]">
                    <span
                      className="block h-full rounded-full bg-[#E87400]"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="w-8 text-right tabular-nums">{formatDigits(count, language)}</span>
                </div>
              );
            })}
          </div>
        )}

        {sorted.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#CFCCC9] bg-[#F8F7F5] px-5 py-9 text-center dark:border-[#3A2A2F] dark:bg-[#1A1114]">
            <div
              aria-hidden="true"
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#E9E5E0] text-[#6B6560] dark:bg-[#2A1C21] dark:text-[#B8A699]"
            >
              <MessageSquare className="h-5 w-5" />
            </div>
            <p className="mt-3 text-[15.5px] font-semibold text-[#1E1915] dark:text-[#FAF2E8]">
              {tr(language, "अजून कोणताही अभिप्राय नाही", "अभी कोई समीक्षा नहीं है", "No reviews yet")}
            </p>
            <p className="mx-auto mt-1 max-w-md text-[13.5px] leading-[1.65] text-[#707070] dark:text-[#D5C2B4]">
              {tr(
                language,
                "या ग्रंथाबद्दल तुमचे मत सर्वप्रथम नोंदवा — तुमचा अभिप्राय इतर वाचकांना मार्गदर्शन करेल.",
                "इस पुस्तक के बारे में सबसे पहले अपनी राय दर्ज करें — आपकी समीक्षा अन्य पाठकों का मार्गदर्शन करेगी।",
                "Be the first to share what you thought of this book — your review will help other readers."
              )}
            </p>
            <button
              type="button"
              onClick={() => onWriteReview(pendingRating || undefined)}
              className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-[#1E1915] px-5 text-[13.5px] font-semibold text-[#1E1915] transition-colors hover:bg-[#1E1915] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] dark:border-[#EDE4D3] dark:text-[#FAF2E8] dark:hover:bg-[#EDE4D3] dark:hover:text-[#1E1915]"
            >
              {tr(language, "पहिला अभिप्राय लिहा", "पहली समीक्षा लिखें", "Write the first review")}
            </button>
          </div>
        ) : (
          <ol className="mt-2 divide-y divide-[#E6E2DD] dark:divide-[#332228]">
            {sorted.map((review) => {
              const key = reviewerKey(review.reviewer_name);
              const followed = followedReviewers.includes(key);
              const liked = likedReviews.includes(review.id);
              const isLong = review.comment.length > 320;
              const isOpen = expanded.has(review.id);
              const isHighlighted = highlightReviewId === review.id;
              const personCount = reviewCountByPerson.get(key) || 1;
              const bg = AVATAR_BGS[nameHash(key) % AVATAR_BGS.length];

              return (
                <li
                  key={review.id}
                  id={`review-${review.id}`}
                  className={cn(
                    "grid scroll-mt-24 grid-cols-1 gap-3 py-6 transition-colors sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-8",
                    isHighlighted && "-mx-3 rounded-xl bg-[#F1F8F4] px-3 dark:bg-[#18261F]"
                  )}
                >
                  {/* Reviewer column */}
                  <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white"
                      style={{ backgroundColor: bg }}
                    >
                      {initialsOf(review.reviewer_name)}
                    </div>
                    <div className="min-w-0 sm:w-full">
                      <div className="truncate text-[14px] font-semibold leading-[1.4] text-[#1E1915] dark:text-[#FAF2E8]">
                        {review.reviewer_name}
                      </div>
                      <div className="text-[12.5px] leading-[1.5] text-[#707070] dark:text-[#B8A699]">
                        {tr(
                          language,
                          `${formatDigits(personCount, language)} अभिप्राय`,
                          `${formatDigits(personCount, language)} समीक्षा`,
                          `${personCount} review${personCount === 1 ? "" : "s"}`
                        )}
                        {" · "}
                        {tr(language, "वाचक", "पाठक", "Reader")}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFollowReviewer(review.reviewer_name)}
                        aria-pressed={followed}
                        className={cn(
                          "mt-2 hidden h-9 cursor-pointer items-center justify-center rounded-full px-5 text-[13.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] sm:inline-flex",
                          followed
                            ? "border border-[#CFCCC9] bg-transparent text-[#1E1915] hover:bg-[#F4F1ED] dark:border-[#4A383E] dark:text-[#FAF2E8] dark:hover:bg-[#2A1C21]"
                            : "bg-[#1E1915] text-white hover:bg-[#39322D] dark:bg-[#EDE4D3] dark:text-[#1E1915] dark:hover:bg-[#FAF2E8]"
                        )}
                      >
                        {followed
                          ? tr(language, "फॉलो करत आहे", "फ़ॉलो कर रहे हैं", "Following")
                          : tr(language, "फॉलो करा", "फ़ॉलो करें", "Follow")}
                      </button>
                    </div>
                  </div>

                  {/* Review body */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <StarRating value={review.rating} size={18} />
                      <time
                        dateTime={review.created_at}
                        className="text-[12.5px] text-[#707070] dark:text-[#B8A699]"
                      >
                        {formatDate(review.created_at, language)}
                      </time>
                    </div>

                    <p
                      className={cn(
                        "gr-review-text mt-3 !max-w-none text-[15.5px] leading-[1.75] text-[#1E1915] dark:text-[#E3D5C9]",
                        isLong && !isOpen && "line-clamp-6"
                      )}
                      lang={language}
                    >
                      {review.comment}
                    </p>

                    {isLong && (
                      <button
                        type="button"
                        onClick={() => toggleExpanded(review.id)}
                        aria-expanded={isOpen}
                        className="mt-1.5 inline-flex cursor-pointer items-center gap-1 rounded text-[13.5px] font-semibold text-[#1E1915] hover:underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] dark:text-[#FAF2E8]"
                      >
                        {isOpen
                          ? tr(language, "कमी पहा", "कम देखें", "Show less")
                          : tr(language, "अधिक पहा", "और देखें", "Show more")}
                        <ChevronDown
                          className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
                          aria-hidden="true"
                        />
                      </button>
                    )}

                    <div className="mt-3 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => toggleLike(review.id)}
                        aria-pressed={liked}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[13px] font-semibold transition-colors hover:bg-[#F1EFEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] dark:hover:bg-[#2A1C21]",
                          liked
                            ? "text-[#1E6B4D] dark:text-[#E5B869]"
                            : "text-[#4F4A45] dark:text-[#D5C2B4]"
                        )}
                      >
                        <ThumbsUp
                          className={cn("h-4 w-4", liked && "fill-current")}
                          aria-hidden="true"
                        />
                        {tr(language, "आवडले", "पसंद आया", "Helpful")}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

export { ReviewComposerModal, averageOf };
