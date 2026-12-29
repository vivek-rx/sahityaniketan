"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Breadcrumbs, type BreadcrumbItem } from "./breadcrumbs";

interface PageHeaderProps {
  title: string;
  titleHindi?: string;
  subtitle?: string;
  className?: string;
  breadcrumbs?: BreadcrumbItem[];
  hideBreadcrumbs?: boolean;
  /** Custom background image path. Defaults to authentic real Marathi books photograph */
  backgroundImage?: string;
  /** Custom badge text (e.g. section or institutional label) */
  categoryBadge?: string;
  children?: React.ReactNode;
}

/**
 * PageHeader — Authentic Archival Page Banner
 * Clearly showcases authentic Marathi library books photograph with high visibility,
 * centered title and subtitle, and premium typography.
 */
export function PageHeader({
  title,
  titleHindi,
  subtitle,
  className,
  breadcrumbs,
  hideBreadcrumbs = false,
  backgroundImage = "/images/real/marathi_books_display.png",
  categoryBadge,
  children,
}: PageHeaderProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-[#E5B869]/30 bg-[#2A060C] py-9 text-white transition-colors select-none sm:py-12 lg:py-14",
        className
      )}
    >
      {/* ── AUTHENTIC MARATHI BOOKS PHOTOGRAPH (HIGH VISIBILITY) ── */}
      {backgroundImage && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <Image
            src={backgroundImage}
            alt="Marathi Literary Archives"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_35%] scale-[1.02] opacity-80 dark:opacity-70"
          />
          {/* Warm maroon/ink scrim: gives every page the same editorial feel */}
          <div className="absolute inset-0 bg-[#2A060C]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#180307]/90 via-[#2A060C]/30 to-[#180307]/75" />
        </div>
      )}

      {/* Thin gold hairlines top and bottom */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5B869]/60 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E5B869]/50 to-transparent" />

      {/* ── FOREGROUND CONTENT (CENTERED & ELEGANT TYPOGRAPHY) ── */}
      <div className="container max-w-4xl mx-auto px-4 relative z-10 flex flex-col items-center justify-center text-center space-y-3">
        {/* Glass Breadcrumbs Component centered */}
        {!hideBreadcrumbs && (
          <div className="flex justify-center mb-1">
            <Breadcrumbs items={breadcrumbs} variant="glass" />
          </div>
        )}

        {categoryBadge && (
          <p className="inline-flex items-center gap-2 rounded-full border border-[#E5B869]/35 bg-[#2A060C]/50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F4D98C] backdrop-blur-sm font-marathi-body">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#E5B869]" />
            {categoryBadge}
          </p>
        )}

        {/* Page / Route Title centered */}
        <h1 className="font-marathi-heading text-2xl sm:text-4xl lg:text-[2.9rem] font-black text-[#FFF9F0] leading-[1.16] tracking-tight drop-shadow-[0_3px_16px_rgba(0,0,0,0.75)] max-w-3xl mx-auto text-balance">
          {title}
        </h1>

        {/* Secondary Marathi / Hindi / English Heading centered */}
        {titleHindi && (
          <p className="text-base sm:text-lg md:text-xl font-bold font-marathi-body text-[#F4D98C] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] mx-auto">
            {titleHindi}
          </p>
        )}

        {/* Short gold rule for editorial rhythm */}
        <span
          aria-hidden
          className="block h-px w-16 bg-gradient-to-r from-transparent via-[#E5B869] to-transparent"
        />

        {/* Narrative / Context Subtitle nicely written and centered */}
        {subtitle && (
          <p className="text-sm sm:text-base md:text-lg leading-relaxed text-[#F5EBDD]/90 font-marathi-body font-medium max-w-2xl mx-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {subtitle}
          </p>
        )}

        {/* Optional Actions or Filter Controls centered */}
        {children && (
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3 w-full">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

export default PageHeader;
