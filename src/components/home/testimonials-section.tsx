"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

export interface EditorialQuote {
  id: string;
  name: string;
  role: string;
  content: string;
}

/**
 * Known seeded placeholder labels from an earlier prototype.
 * Filtered out on the public homepage so visitors never see fabricated quotes;
 * real entries added via /admin/testimonials appear automatically.
 */
const PLACEHOLDER_IDS = new Set(["test-1", "test-2", "test-3", "test-4"]);
const PLACEHOLDER_NAMES = new Set([
  "ज्येष्ठ साहित्य संशोधक",
  "स्पर्धा परीक्षा उत्तीर्ण वाचक",
  "मराठी भाषा अभ्यासक",
  "आजीवन सभासद (४० वर्षे)",
  "Senior Literary Scholar",
  "Civil Services Aspirant",
  "Marathi Language Scholar",
  "Life Member (40 Years)",
]);

function isRealQuote(item: { id?: string; name?: string; content?: string; quote?: string; is_active?: boolean }): boolean {
  if (item.is_active === false) return false;
  const text = (item.content || item.quote || "").trim();
  const name = (item.name || "").trim();
  if (!text || !name) return false;
  if (item.id && PLACEHOLDER_IDS.has(item.id)) return false;
  if (PLACEHOLDER_NAMES.has(name)) return false;
  return true;
}

interface TestimonialsSectionProps {
  initialTestimonials?: EditorialQuote[];
}

/**
 * Calm editorial pull-quote section for real reader testimonials.
 * Automatically stays hidden (`return null`) until real quotes are added via
 * /admin/testimonials — zero fake names, zero postcard gimmicks, zero doodles.
 */
export function TestimonialsSection({
  initialTestimonials,
}: TestimonialsSectionProps) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";

  const [quotes, setQuotes] = useState<EditorialQuote[]>(() =>
    (initialTestimonials || []).filter(isRealQuote)
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/testimonials", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.success || !Array.isArray(data.testimonials)) return;
        const verified: EditorialQuote[] = data.testimonials
          .filter(isRealQuote)
          .map((t: Record<string, unknown>, i: number) => ({
            id: String(t.id || `quote-${i}`),
            name: String(t.name || "").trim(),
            role: String(t.role || t.designation || "").trim(),
            content: String(t.content || t.quote || "").trim(),
          }));
        setQuotes(verified);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Stay completely hidden when there are no real verified quotes yet.
  if (quotes.length === 0) {
    return null;
  }

  const isSingle = quotes.length === 1;

  return (
    <section
      aria-labelledby="reader-voices-heading"
      className="border-b border-[#E5DAC6] bg-[#FAF6EE] py-16 transition-colors dark:border-[#2C1E23] dark:bg-[#120B0D] sm:py-24"
    >
      <div className="section max-w-6xl">
        {/* Open editorial header */}
        <header className="max-w-2xl">
          <p
            className={cn(
              "text-xs font-bold text-[#800020] dark:text-[#E5B869] sm:text-sm",
              isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
            )}
          >
            {isEn ? "Reader Voices" : isHi ? "पाठक विचार" : "वाचक मनोगत"}
          </p>
          <h2
            id="reader-voices-heading"
            className={cn(
              headingFont,
              "mt-2 text-2xl font-bold leading-[1.25] text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl"
            )}
            style={{ textWrap: "balance" }}
          >
            {isEn
              ? "What Our Readers Say"
              : isHi
                ? "साहित्य निकेतन के बारे में पाठकों के अनुभव"
                : "साहित्य निकेतनविषयी वाचकांचे अनुभव"}
          </h2>
        </header>

        {/* Clean editorial pull-quotes (zero stamps, zero flip gimmicks, zero fake signatures) */}
        <div
          className={cn(
            "mt-10 sm:mt-12",
            isSingle
              ? "max-w-3xl"
              : quotes.length === 2
                ? "grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12"
                : "grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-10"
          )}
        >
          {quotes.map((item) => (
            <figure
              key={item.id}
              className="flex h-full flex-col justify-between border-t-2 border-[#800020] pt-6 dark:border-[#E5B869]"
            >
              <blockquote
                className={cn(
                  headingFont,
                  "font-normal leading-[1.68] text-[#1E1915] dark:text-[#FAF2E8]",
                  isSingle ? "text-xl sm:text-[26px]" : "text-lg sm:text-[20px]"
                )}
              >
                {`“${item.content.replace(/^[“"']+|[”"']+$/g, "").trim()}”`}
              </blockquote>

              <figcaption className="mt-6 border-t border-[#E5DAC6] pt-4 dark:border-[#2C1E23]">
                <span className="block font-marathi-body text-[15px] font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                  — {item.name}
                </span>
                {item.role && item.role !== item.name && (
                  <span className="mt-0.5 block font-marathi-body text-xs font-medium text-[#6B5D51] dark:text-[#B8A699] sm:text-[13px]">
                    {item.role}
                  </span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TestimonialsSection;
