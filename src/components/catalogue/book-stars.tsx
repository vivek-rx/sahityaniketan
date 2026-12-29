"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const STAR_PATH =
  "M12 1.9l3.07 6.22 6.87.99-4.97 4.84 1.17 6.84L12 17.56 5.86 20.79 7.03 13.95 2.06 9.11l6.87-.99L12 1.9z";

/** One rating star. Filled stars are the warm Goodreads orange; empty stars
 *  can be either an outline (rate widget) or a soft filled disc (summary). */
export function StarGlyph({
  filled,
  emptyFilled = false,
  size = 18,
  className,
}: {
  filled: boolean;
  emptyFilled?: boolean;
  size?: number;
  className?: string;
}) {
  const solid = filled || emptyFilled;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={cn(
        "shrink-0",
        filled
          ? "text-[#E87400]"
          : emptyFilled
            ? "text-[#D9D6D2] dark:text-[#4A383E]"
            : "text-[#7A7672] dark:text-[#8E837C]",
        className
      )}
    >
      <path
        d={STAR_PATH}
        fill={solid ? "currentColor" : "none"}
        stroke={emptyFilled ? "none" : "currentColor"}
        strokeWidth={filled ? 1 : 1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Read-only star row. Rounds to the nearest whole star, like Goodreads. */
export function StarRating({
  value,
  size = 18,
  className,
  starClassName,
  gapClassName = "gap-0.5",
  emptyFilled = false,
}: {
  value: number;
  size?: number;
  className?: string;
  starClassName?: string;
  gapClassName?: string;
  emptyFilled?: boolean;
}) {
  const safe = Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0;
  const rounded = Math.round(safe);
  return (
    <span
      className={cn("inline-flex items-center", gapClassName, className)}
      role="img"
      aria-label={`${safe.toFixed(1)} / 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <StarGlyph
          key={n}
          filled={n <= rounded}
          emptyFilled={emptyFilled}
          size={size}
          className={starClassName}
        />
      ))}
    </span>
  );
}

/** Interactive 1–5 star selector used on the page and in the review dialog. */
export function InteractiveStars({
  value,
  onChange,
  size = 32,
  label,
  className,
  gapClassName = "gap-1.5",
}: {
  value: number;
  onChange: (next: number) => void;
  size?: number;
  label: string;
  className?: string;
  gapClassName?: string;
}) {
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("inline-flex items-center", gapClassName, className)}
      onMouseLeave={() => setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} / 5`}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          onClick={() => onChange(n)}
          className="cursor-pointer rounded-full p-0.5 transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F8363] dark:focus-visible:outline-[#E5B869]"
        >
          <StarGlyph filled={n <= active} size={size} />
        </button>
      ))}
    </div>
  );
}
