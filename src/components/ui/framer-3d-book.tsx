"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { BLUR_PLACEHOLDER } from "@/lib/image-utils";
import { useLanguage } from "@/context/language-context";
import { hapticTap } from "@/lib/haptics";

interface Framer3DBookProps {
  title: string;
  author: string;
  coverImage?: string;
  isbn?: string;
  callNumber?: string;
  shelf?: string;
  category?: string;
  width?: number;
  height?: number;
  className?: string;
  onClick?: () => void;
}

// Curated library binding color themes (Cloth & Leather tones)
const BINDING_THEMES = [
  {
    bg: "from-[#4A0E17] via-[#661623] to-[#30080E]", // Heritage Maroon
    border: "border-amber-300/50",
    accent: "text-amber-200",
    pillBg: "bg-amber-950/70 border-amber-400/40 text-amber-200",
  },
  {
    bg: "from-[#5C0017] via-[#7A1324] to-[#3A040B]", // Deep Crimson
    border: "border-amber-200/50",
    accent: "text-amber-100",
    pillBg: "bg-[#3A040B]/80 border-amber-300/40 text-amber-100",
  },
  {
    bg: "from-[#3A040B] via-[#55000E] to-[#1E0A0D]", // Oxblood Leather
    border: "border-[#E5B869]/50",
    accent: "text-[#F4D98C]",
    pillBg: "bg-black/40 border-[#E5B869]/40 text-[#F4D98C]",
  },
  {
    bg: "from-[#6B4310] via-[#8A5A16] to-[#3E2506]", // Antique Gold Ochre
    border: "border-amber-200/55",
    accent: "text-amber-100",
    pillBg: "bg-[#3E2506]/80 border-amber-200/40 text-amber-100",
  },
  {
    bg: "from-[#4E2A06] via-[#6E3C09] to-[#321A02]", // Vintage Ochre
    border: "border-amber-300/50",
    accent: "text-amber-100",
    pillBg: "bg-amber-950/70 border-amber-400/40 text-amber-200",
  },
];

/**
 * Framer 3D Interactive Book Component
 * Features realistic 3D spine creases, gloss reflections, page-turn paper preview,
 * and an authentic, publication-quality typographic library hardcover binding.
 * Completely free of AI-generated stock covers.
 */
export function Framer3DBook({
  title,
  author,
  coverImage,
  isbn,
  callNumber,
  shelf,
  category,
  width = 200,
  height = 305,
  className = "",
  onClick,
}: Framer3DBookProps) {
  const { language } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);

  const labels = {
    libraryFull:
      language === "en"
        ? "Sahitya Niketan Library"
        : language === "hi"
          ? "साहित्य निकेतन पुस्तकालय"
          : "साहित्य निकेतन ग्रंथालय",
    libraryShort: language === "en" ? "Sahitya Niketan" : "साहित्य निकेतन",
    city: language === "en" ? "Ambajogai" : "अंबाजोगाई",
    imprint:
      language === "en"
        ? "Public Library • Est. 1945"
        : language === "hi"
          ? "सार्वजनिक पुस्तकालय • स्थापना १९४५"
          : "सार्वजनिक ग्रंथालय • स्थापना १९४५",
    defaultCollection:
      language === "en"
        ? "Class 'A' Collection"
        : language === "hi"
          ? "वर्ग 'अ' संग्रह"
          : "वर्ग 'अ' संग्रह",
    publicLibrary:
      language === "en"
        ? "Public Reading Room"
        : language === "hi"
          ? "सार्वजनिक वाचनालय"
          : "सार्वजनिक वाचनालय",
  };
  const isLatin = language === "en";

  // Deterministic binding palette based on book title
  const theme = useMemo(() => {
    let hash = 0;
    const str = title + (category || "");
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    const idx = Math.abs(hash) % BINDING_THEMES.length;
    return BINDING_THEMES[idx];
  }, [title, category]);

  // Allow genuine cover URLs (free book API URLs, uploaded URLs, and real published book covers)
  const isRealExternalCover = useMemo(() => {
    if (!coverImage || coverImage.trim() === "") return false;
    // Reject any old AI book image paths or placeholders
    if (
      coverImage.includes("book_") ||
      coverImage.includes("manuscript_") ||
      coverImage.includes("placeholder") ||
      coverImage.startsWith("/api/covers/")
    ) {
      return false;
    }
    return (
      coverImage.startsWith("https://") ||
      coverImage.startsWith("http://") ||
      coverImage.startsWith("/images/covers/") ||
      coverImage.startsWith("/images/real/")
    );
  }, [coverImage]);

  const handleImageError = () => {
    setImageError(true);
  };

  const showTypographicCover = !isRealExternalCover || imageError;

  return (
    <div
      onClick={() => {
        hapticTap();
        setIsHovered((prev) => !prev);
        onClick?.();
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}

      className={`relative cursor-pointer select-none transition-all duration-500 ease-out flex items-center justify-center max-w-full ${className}`}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        perspective: "1200px",
      }}
    >
      {/* 3D Book Container */}
      <motion.div
        className="relative w-full h-full rounded-md transform-gpu"
        style={{
          transformStyle: "preserve-3d",
          boxShadow: isHovered
            ? "0px 1px 2px rgba(0, 0, 0, 0.3), 0px 4px 8px rgba(0, 0, 0, 0.25), 0px 12px 24px rgba(0, 0, 0, 0.22), 0px 24px 36px rgba(0, 0, 0, 0.18)"
            : "0px 2px 8px rgba(0, 0, 0, 0.14)",
        }}
        animate={{
          scale: isHovered ? 1.035 : 1,
          y: isHovered ? -2 : 0,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.85 }}
      >
        {/* Stacked Paper Fore-Edge (visible thickness on the right edge) */}
        <div
          aria-hidden="true"
          className="absolute top-[2px] bottom-[2px] -right-[3px] w-[4px] rounded-r-[2px] pointer-events-none z-0"
          style={{
            background:
              "repeating-linear-gradient(90deg, #E7DEC9 0px, #F7F1E3 1px, #DDD2BA 2px, #F3ECDA 3px)",
            boxShadow: "inset 0 0 1px rgba(60, 40, 20, 0.22)",
          }}
        />

        {/* Inside Printed Title Page (revealed when the hardcover opens) */}
        <div
          className="absolute inset-0 rounded-r-[3px] overflow-hidden z-0 select-none border border-[#D8CCB4]"
          style={{
            backgroundColor: "#FAF4E7",
            backgroundImage:
              "radial-gradient(ellipse at 60% 42%, rgba(255, 252, 244, 0.85) 0%, rgba(242, 233, 214, 0.92) 72%, rgba(223, 210, 184, 0.95) 100%), repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(120, 92, 56, 0.03) 3px, rgba(120, 92, 56, 0.03) 4px)",
          }}
        >
          {/* Bound Spine Gutter Shadow */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[26px] pointer-events-none z-10"
            style={{
              background:
                "linear-gradient(90deg, rgba(42, 26, 14, 0.34) 0%, rgba(62, 42, 24, 0.14) 30%, rgba(90, 66, 40, 0.04) 68%, rgba(0, 0, 0, 0) 100%)",
            }}
          />

          {/* Subtle Inner Edge Highlight */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-[6px] pointer-events-none z-10"
            style={{
              background:
                "linear-gradient(270deg, rgba(110, 84, 52, 0.12) 0%, rgba(255, 255, 255, 0) 100%)",
            }}
          />

          {/* Classic Letterpress Double Border */}
          <div
            aria-hidden="true"
            className="absolute inset-[7px] left-[13px] border border-[#800020]/30 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[10px] left-[16px] border border-[#9E7B3B]/35 pointer-events-none"
          />

          {/* Corner Printer Marks */}
          <span aria-hidden="true" className="absolute left-[11px] top-[5px] text-[7px] leading-none text-[#800020]/45">✦</span>
          <span aria-hidden="true" className="absolute right-[5px] top-[5px] text-[7px] leading-none text-[#800020]/45">✦</span>
          <span aria-hidden="true" className="absolute left-[11px] bottom-[5px] text-[7px] leading-none text-[#800020]/45">✦</span>
          <span aria-hidden="true" className="absolute right-[5px] bottom-[5px] text-[7px] leading-none text-[#800020]/45">✦</span>

          {/* Printed Title Page Content */}
          <div className="relative z-10 flex h-full w-full flex-col justify-between pl-[22px] pr-[16px] py-[18px] text-center text-[#231912]">
            {/* Top Running Header / Ex Libris */}
            <div className="space-y-0.5">
              <div
                className={
                  isLatin
                    ? "text-[7px] sm:text-[8px] font-semibold tracking-[0.2em] uppercase text-[#800020]/85 font-serif"
                    : "text-[8px] sm:text-[9px] font-bold tracking-normal text-[#800020]/90 font-marathi-heading"
                }
              >
                {labels.libraryShort}
              </div>
              <div className="flex items-center justify-center gap-1.5">
                <span className="h-[1px] w-4 bg-[#9E7B3B]/45" />
                <span
                  className={
                    isLatin
                      ? "text-[6px] sm:text-[6.5px] italic tracking-[0.14em] text-[#7A624B] font-serif"
                      : "text-[6.5px] sm:text-[7.5px] tracking-normal text-[#7A624B] font-marathi-body"
                  }
                >
                  {labels.city}
                </span>
                <span className="h-[1px] w-4 bg-[#9E7B3B]/45" />
              </div>
            </div>

            {/* Center Printed Title & Author */}
            <div className="my-auto flex flex-col items-center justify-center gap-1.5 px-0.5">
              <h4
                className={
                  isLatin
                    ? "font-serif text-[12px] sm:text-[13.5px] font-bold leading-[1.35] tracking-[0.01em] text-[#1C130D] line-clamp-3"
                    : "font-marathi-heading text-[12.5px] sm:text-[14px] font-bold leading-[1.4] tracking-normal text-[#1C130D] line-clamp-3"
                }
                style={{ textWrap: "balance" }}
              >
                {title}
              </h4>

              {/* Classic Printer's Ornament */}
              <div className="my-0.5 flex items-center justify-center gap-1.5 text-[#9E7B3B]" aria-hidden="true">
                <span className="h-[1px] w-5 bg-[#9E7B3B]/55" />
                <span className="h-[4px] w-[4px] rotate-45 border border-[#800020]/65 bg-[#C5A059]/40" />
                <span className="h-[1px] w-5 bg-[#9E7B3B]/55" />
              </div>

              <p
                className={
                  isLatin
                    ? "font-serif text-[8.5px] sm:text-[9.5px] italic font-medium leading-[1.35] text-[#4E3B2B] line-clamp-2"
                    : "font-marathi-body text-[9px] sm:text-[10px] font-semibold leading-[1.4] tracking-normal text-[#4E3B2B] line-clamp-2"
                }
              >
                {author}
              </p>
            </div>

            {/* Bottom Colophon / Library Imprint */}
            <div className="space-y-1">
              <div className="mx-auto h-[1px] w-[72%] bg-[#9E7B3B]/35" />
              <div
                className={
                  isLatin
                    ? "text-[6.2px] sm:text-[6.8px] font-medium tracking-[0.08em] text-[#6E5945] font-serif"
                    : "text-[6.5px] sm:text-[7.2px] font-medium tracking-normal text-[#6E5945] font-marathi-body"
                }
              >
                {labels.imprint}
              </div>
              {callNumber && (
                <div className="text-[6.2px] sm:text-[6.8px] tracking-[0.12em] text-[#800020]/75 font-serif">
                  {callNumber}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Front Cover (swings open like a hardcover with a cream endpaper back) */}
        <motion.div
          className="absolute inset-0 rounded-r-[3px] z-10 shadow-md origin-left transform-gpu"
          style={{
            transformStyle: "preserve-3d",
          }}
          animate={{
            rotateY: isHovered ? -68 : 0,
          }}
          transition={{ type: "spring", stiffness: 220, damping: 26, mass: 0.9 }}
        >
          {/* Inside Front Endpaper (visible on the back of the opened cover) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-l-[3px] overflow-hidden border border-[#CDBE9F]"
            style={{
              transform: "rotateY(180deg)",
              backfaceVisibility: "hidden",
              backgroundColor: "#EFE5CE",
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(128, 0, 32, 0.03) 0px, rgba(128, 0, 32, 0.03) 1px, transparent 1px, transparent 9px), radial-gradient(circle at 30% 30%, rgba(255, 250, 238, 0.55), rgba(214, 198, 166, 0.65))",
            }}
          >
            <div
              className="absolute inset-y-0 right-0 w-[14px]"
              style={{
                background:
                  "linear-gradient(270deg, rgba(55, 34, 18, 0.25) 0%, rgba(0, 0, 0, 0) 100%)",
              }}
            />
          </div>

          {/* Front Cover Face */}
          <div
            className="absolute inset-0 rounded-r-[3px] overflow-hidden"
            style={{ backfaceVisibility: "hidden" }}
          >
            {/* Authentic Library Hardcover Typographic Binding */}
            {showTypographicCover ? (
              <div
                className={`absolute inset-0 bg-gradient-to-br ${theme.bg} p-2.5 sm:p-4 flex flex-col justify-between text-white font-marathi-body select-none`}
              >
                {/* Outer & Inner Embossed Gold Foil Border */}
                <div className={`absolute inset-1.5 sm:inset-2 border ${theme.border} rounded pointer-events-none`} />
                <div className="absolute inset-2.5 sm:inset-3 border border-amber-300/20 rounded pointer-events-none" />

                {/* Header: Library Institutional Emblem */}
                <div className="relative z-10 pt-0.5 sm:pt-1 text-center">
                  <div className="flex items-center justify-center gap-1 text-[7.5px] sm:text-[9px] font-bold text-amber-200/90 tracking-widest uppercase">
                    <span>✦</span>
                    <span>{labels.libraryShort}</span>
                    <span>✦</span>
                  </div>
                  <span className="text-[6.5px] sm:text-[7.5px] text-amber-300/70 tracking-wider block">{labels.city}</span>
                </div>

                {/* Center: Book Title & Author in Classical Lettering */}
                <div className="relative z-10 my-auto py-1 sm:py-2 text-center px-1">
                  <h4 className="font-marathi-heading text-xs sm:text-base font-extrabold text-amber-100 leading-snug drop-shadow-sm line-clamp-2 sm:line-clamp-3">
                    {title}
                  </h4>
                  <div className="h-[1px] w-8 sm:w-10 bg-gradient-to-r from-transparent via-amber-300/70 to-transparent mx-auto my-1 sm:my-2" />
                  <p className={`font-marathi-body text-[8.5px] sm:text-[11px] font-semibold ${theme.accent} line-clamp-1 sm:line-clamp-2`}>
                    {author}
                  </p>
                </div>

                {/* Bottom: Library Accession / Call Number Bar */}
                <div className="relative z-10 pb-0.5 sm:pb-1 text-center">
                  <div
                    className={`inline-block border px-1.5 sm:px-2 py-0.5 rounded text-[7px] sm:text-[9px] font-mono tracking-tight ${theme.pillBg}`}
                  >
                    {callNumber || isbn || labels.defaultCollection}
                  </div>
                  <span className="text-[6.5px] sm:text-[7.5px] text-amber-200/60 block mt-0.5 sm:mt-1 tracking-wider">
                    {labels.publicLibrary}
                  </span>
                </div>
              </div>
            ) : (
              <Image
                src={coverImage!}
                alt={title}
                fill
                sizes={`${width}px`}
                placeholder="blur"
                blurDataURL={BLUR_PLACEHOLDER}
                loading="lazy"
                onError={handleImageError}
                className="object-cover object-center w-full h-full"
                priority={false}
              />
            )}

            {/* Realistic Book Spine Crease & Shadow Overlay */}
            <div
              className="absolute top-0 bottom-0 left-0 w-[20px] pointer-events-none z-20"
              style={{
                background:
                  "linear-gradient(90deg, rgba(0, 0, 0, 0.45) 0%, rgba(255, 255, 255, 0.4) 22%, rgba(0, 0, 0, 0.35) 42%, rgba(255, 255, 255, 0.3) 50%, rgba(0, 0, 0, 0.2) 75%, rgba(255, 255, 255, 0) 100%)",
                opacity: 0.5,
              }}
            />

            {/* Diagonal Book Cover Gloss Reflection Overlay */}
            <div
              className="absolute inset-0 pointer-events-none z-20"
              style={{
                background:
                  "linear-gradient(35deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 50%, rgba(0, 0, 0, 0.15) 100%)",
              }}
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
