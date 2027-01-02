"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { useLanguage } from "@/context/language-context";
import type { CustomPageRecord } from "@/lib/cms-types";

export function CustomPageRenderer({ page }: { page: CustomPageRecord }) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";

  const title = isEn
    ? page.title_en || page.title_mr
    : isHi
      ? page.title_hi || page.title_mr
      : page.title_mr;

  const subtitle = isEn
    ? page.subtitle_en || page.subtitle_mr
    : isHi
      ? page.subtitle_hi || page.subtitle_mr
      : page.subtitle_mr;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] dark:bg-[#120B0D] dark:text-[#FAF2E8]">
        <article className="section max-w-4xl py-14 sm:py-20">
          <header className="mx-auto max-w-3xl text-center">
            {!page.is_published && (
              <span className="mb-3 inline-block rounded-full border border-[#C5A059] bg-[#FFF4D6] px-3 py-1 text-xs font-bold text-[#6E4411]">
                {isEn ? "Draft Preview (Admin Only)" : "मसुदा पूर्वदृश्य"}
              </span>
            )}
            <h1
              className={`${headingFont} text-3xl font-bold leading-tight text-[#1E1915] dark:text-[#FAF2E8] sm:text-5xl`}
              style={{ textWrap: "balance" }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-[#5C4E42] dark:text-[#C4B4A6] sm:text-lg">
                {subtitle}
              </p>
            )}
          </header>

          <div className="mt-12 space-y-8">
            {(page.blocks || []).map((block) => {
              const text = isEn
                ? block.en || block.mr
                : isHi
                  ? block.hi || block.mr
                  : block.mr;

              if (block.type === "heading") {
                return (
                  <h2
                    key={block.id}
                    className={`${headingFont} text-2xl font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-3xl`}
                  >
                    {text}
                  </h2>
                );
              }

              if (block.type === "paragraph") {
                return (
                  <div
                    key={block.id}
                    className="text-[15.5px] leading-[1.85] text-[#3B3027] dark:text-[#E2D6C8] sm:text-[17px]"
                    dangerouslySetInnerHTML={{ __html: text }}
                  />
                );
              }

              if (block.type === "quote") {
                return (
                  <blockquote
                    key={block.id}
                    className="border-l-2 border-[#800020] pl-5 text-lg font-semibold leading-relaxed text-[#1E1915] dark:border-[#E5B869] dark:text-[#FAF2E8] sm:text-xl"
                  >
                    {text}
                  </blockquote>
                );
              }

              if (block.type === "image" && block.mr) {
                return (
                  <figure key={block.id} className="overflow-hidden rounded-2xl border border-[#E5DAC6] bg-[#FFFCF6] p-2 dark:border-[#332228] dark:bg-[#1A1215]">
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl">
                      <Image src={block.mr} alt={block.meta || title} fill className="object-cover" unoptimized />
                    </div>
                    {block.meta && (
                      <figcaption className="mx-auto max-w-none px-2 pb-1 pt-2.5 text-center text-xs text-[#6B5D51] dark:text-[#C4B4A6]">
                        {block.meta}
                      </figcaption>
                    )}
                  </figure>
                );
              }

              if (block.type === "button" && block.meta) {
                return (
                  <div key={block.id}>
                    <Link
                      href={block.meta}
                      className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#66001A]"
                    >
                      <span>{text || (isEn ? "Open" : "पहा")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                );
              }

              return null;
            })}
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
