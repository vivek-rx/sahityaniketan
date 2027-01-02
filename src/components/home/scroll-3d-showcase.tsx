"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { EditableText } from "@/components/cms/editable";
import { hapticTap } from "@/lib/haptics";

/**
 * Scroll-linked 3D hardcover showcase using Framer Motion only (0 KB extra bundle).
 * GPU-composited rotateX / rotateY / scale / shadow response with reduced-motion support.
 */
export function Scroll3DShowcase() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";

  const sectionRef = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.5,
  });

  const rotateY = useTransform(smoothProgress, [0, 0.5, 1], [-18, -5, 14]);
  const rotateX = useTransform(smoothProgress, [0, 0.5, 1], [10, 3, -8]);
  const bookY = useTransform(smoothProgress, [0, 0.5, 1], [28, 0, -20]);
  const bookScale = useTransform(smoothProgress, [0, 0.5, 1], [0.94, 1.02, 0.96]);
  const sheenX = useTransform(smoothProgress, [0, 1], ["-60%", "140%"]);

  const title = isEn ? "Mrityunjay" : "मृत्युंजय";
  const author = isEn ? "Shivaji Sawant" : isHi ? "शिवाजी सावंत" : "शिवाजी सावंत";
  const eyebrow = isEn
    ? "Featured Hardcover Edition"
    : isHi
      ? "विशेष संग्रहीत ग्रंथ"
      : "विशेष संग्रहित ग्रंथ";
  const heading = isEn
    ? "Every classic feels alive in your hands"
    : isHi
      ? "हर कालजयी ग्रंथ को करीब से अनुभव करें"
      : "प्रत्येक अभिजात ग्रंथ अनुभवा जिवंतपणे";
  const body = isEn
    ? "Scroll gently to turn our featured Marathi classic in 3D, or tap the cover to peek inside. Built with pure CSS 3D transforms for smooth 60/120fps motion even on mid-range phones."
    : isHi
      ? "इस कालजयी मराठी ग्रंथ को 3D में देखने के लिए स्क्रॉल करें, या भीतर झांकने के लिए आवरण पर टैप करें। यह सामान्य मोबाइल पर भी सहज चलता है।"
      : "हा अभिजात मराठी ग्रंथ ३डी मध्ये पाहण्यासाठी हळूच स्क्रोल करा, किंवा आत पाहण्यासाठी मुखपृष्ठावर टॅप करा. साध्या मोबाईलवरही हे सहज आणि गुळगुळीत चालते.";
  const hint = opened
    ? isEn
      ? "Tap to close cover"
      : isHi
        ? "आवरण बंद करने के लिए टैप करें"
        : "मुखपृष्ठ बंद करण्यासाठी टॅप करा"
    : isEn
      ? "Tap the book to peek inside"
      : isHi
        ? "भीतर देखने के लिए पुस्तक पर टैप करें"
        : "आत पाहण्यासाठी पुस्तकावर टॅप करा";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-[#E5DAC6] bg-gradient-to-b from-[#FAF6EE] via-[#F4ECE0] to-[#FAF6EE] py-16 dark:border-[#2C1E23] dark:from-[#120B0D] dark:via-[#191014] dark:to-[#120B0D] sm:py-24"
    >
      {/* Subtle warm radial glow behind the floating book */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C5A059]/12 blur-3xl dark:bg-[#800020]/22 lg:left-[30%]"
      />

      <div className="section relative z-10 max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Scroll-linked 3D Hardcover Book */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div
              style={{ perspective: "1400px", transform: "translateZ(60px)" }}
              className="relative z-20 flex h-[360px] w-full items-center justify-center sm:h-[420px]"
            >
              <motion.button
                type="button"
                aria-label={`${title} — ${hint}`}
                onClick={() => {
                  hapticTap();
                  setOpened((prev) => !prev);
                }}
                animate={{ x: opened ? 48 : 0 }}
                transition={{ type: "spring", stiffness: 180, damping: 24 }}
                style={{
                  rotateY,
                  rotateX,
                  y: bookY,
                  scale: bookScale,
                  transformStyle: "preserve-3d",
                }}
                className="group relative h-[264px] w-[180px] cursor-pointer rounded-r-md focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#800020] sm:h-[348px] sm:w-[238px]"
              >
                {/* Floor ambient shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-7 left-3 right-3 h-8 rounded-full bg-[#2B120C]/25 blur-xl dark:bg-black/55"
                  style={{ transform: "translateZ(-40px)" }}
                />

                {/* Back Cover */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-r-md bg-[#3D0D14] shadow-inner"
                  style={{ transform: "translateZ(-16px)" }}
                />

                {/* Spine (left side thickness) */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 top-0 w-[30px] origin-left rounded-l-[2px] bg-gradient-to-r from-[#2D070C] via-[#5E141E] to-[#3B0A11]"
                  style={{ transform: "rotateY(-90deg) translateZ(1px)" }}
                >
                  <div className="flex h-full flex-col items-center justify-between py-4 text-[#E5B869]/80">
                    <span className="h-px w-4 bg-[#E5B869]/50" />
                    <span
                      className={`${headingFont} text-[10px] font-bold tracking-normal`}
                      style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                    >
                      {title}
                    </span>
                    <span className="h-px w-4 bg-[#E5B869]/50" />
                  </div>
                </div>

                {/* Stacked cream paper fore-edge */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-[3px] right-0 top-[3px] w-[26px] origin-right"
                  style={{
                    transform: "rotateY(90deg) translateZ(-2px)",
                    background:
                      "repeating-linear-gradient(90deg, #E8DEC9 0px, #FAF4E6 2px, #DCD0B8 3px, #F4ECDA 4px)",
                  }}
                />

                {/* Inside Cream Title Page (revealed cleanly on tap; hidden when closed to avoid GPU z-fighting) */}
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center rounded-r-md border border-[#D8CCB4] bg-[#FAF4E7] px-5 text-center shadow-inner transition-opacity duration-200 ${
                    opened ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    transform: "translateZ(2px)",
                    backgroundImage:
                      "radial-gradient(ellipse at 55% 40%, #FFFDF7 0%, #F2E9D6 80%, #E3D6BC 100%)",
                  }}
                >
                  <p className="mx-auto max-w-none text-center text-[10px] font-semibold text-[#800020]">
                    {isEn ? "Sahitya Niketan Library" : "साहित्य निकेतन ग्रंथालय"}
                  </p>
                  <div className="my-3 h-px w-10 bg-[#C5A059]" />
                  <p className={`${headingFont} mx-auto max-w-none text-center text-lg font-bold text-[#1E1915]`}>
                    {title}
                  </p>
                  <p className="mx-auto mt-1 max-w-none text-center text-xs font-medium text-[#5C4E42]">
                    {author}
                  </p>
                  <p className="mx-auto mt-5 max-w-none text-center text-[10px] text-[#7A6858]">
                    {isEn
                      ? "Ambajogai • Est. 1945"
                      : isHi
                        ? "अंबाजोगाई • स्थापना १९४५"
                        : "अंबाजोगाई • स्थापना १९४५"}
                  </p>
                </div>

                {/* Hinged Front Hardcover */}
                <div
                  className="absolute inset-0"
                  style={{
                    transform: "translateZ(18px)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  <motion.div
                    animate={{ rotateY: opened ? -128 : 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 24, mass: 0.9 }}
                    style={{
                      transformOrigin: "left center",
                      transformStyle: "preserve-3d",
                    }}
                    className="relative h-full w-full"
                  >
                    {/* Front cover face */}
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 overflow-hidden rounded-r-md border border-[#C5A059]/30 bg-[#3B0A11] shadow-[0_18px_40px_-14px_rgba(35,12,8,0.45)]"
                    >
                      <Image
                        src="/images/covers/mrityunjay.jpg"
                        alt={`${title} — ${author}`}
                        fill
                        sizes="(max-width: 640px) 180px, 238px"
                        className="object-cover"
                      />
                      {/* Hinge crease */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/45 via-black/15 to-transparent"
                      />
                      {/* Scroll-linked specular sheen */}
                      <motion.div
                        aria-hidden="true"
                        style={{ x: sheenX }}
                        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/22 to-transparent"
                      />
                    </div>

                    {/* Inside front endpaper (real hardcover lining, never mirrored cover) */}
                    <div
                      aria-hidden="true"
                      style={{
                        transform: "rotateY(180deg)",
                        backfaceVisibility: "hidden",
                        backgroundColor: "#460B15",
                        backgroundImage:
                          "radial-gradient(circle at 20% 20%, rgba(229,184,105,0.18), transparent 55%), repeating-linear-gradient(45deg, rgba(229,184,105,0.08) 0px, rgba(229,184,105,0.08) 2px, transparent 2px, transparent 10px)",
                      }}
                      className="absolute inset-0 flex flex-col items-center justify-center rounded-l-md border border-[#C5A059]/45 p-5 text-center shadow-inner"
                    >
                      <div className="rounded-xl border border-[#E5B869]/35 px-4 py-5">
                        <p className="mx-auto max-w-none text-center text-[10px] font-semibold text-[#E5B869]">
                          {isEn ? "EX LIBRIS" : "संग्रह नोंद"}
                        </p>
                        <div className="mx-auto my-2.5 h-px w-10 bg-[#E5B869]/50" />
                        <p className={`${headingFont} mx-auto max-w-none text-center text-xs font-bold text-[#FAF2E8]`}>
                          {isEn ? "Sahitya Niketan" : "साहित्य निकेतन"}
                        </p>
                        <p className="mx-auto mt-1 max-w-none text-center text-[10px] text-[#E5D5C0]">
                          {isEn ? "Ambajogai" : "अंबाजोगाई"}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.button>
            </div>

            <p className="mx-auto mt-1 max-w-none text-center text-xs font-medium text-[#7A6858] dark:text-[#B8A699]">
              {hint}
            </p>
          </div>

          {/* Right: Calm Editorial Copy */}
          <div className="text-center lg:col-span-7 lg:text-left">
            <EditableText
              id="home.showcase.eyebrow"
              value={eyebrow}
              as="p"
              rich={false}
              className={`mx-auto max-w-none text-xs font-semibold text-[#800020] dark:text-[#E5B869] sm:text-sm lg:mx-0 ${
                isEn ? "uppercase tracking-wider" : "tracking-normal"
              }`}
            />
            <EditableText
              id="home.showcase.heading"
              value={heading}
              as="h2"
              rich={false}
              className={`${headingFont} mt-3 text-2xl font-bold leading-[1.3] text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl`}
              style={{ textWrap: "balance" }}
            />
            <EditableText
              id="home.showcase.body"
              value={body}
              as="p"
              className="mx-auto mt-4 max-w-xl text-sm leading-[1.85] text-[#4A4139] dark:text-[#D5C2B4] sm:text-base lg:mx-0"
            />

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link
                href="/catalogue"
                onClick={() => hapticTap()}
                className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-6 py-2.5 text-sm font-bold text-[#FFF9F0] shadow-xs transition-colors hover:bg-[#66001A]"
              >
                <span>
                  {isEn
                    ? "Explore Full Catalogue"
                    : isHi
                      ? "संपूर्ण ग्रंथसूची देखें"
                      : "संपूर्ण ग्रंथसूची पहा"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/awards"
                onClick={() => hapticTap()}
                className="inline-flex items-center gap-2 rounded-full border border-[#800020]/30 bg-[#FFFCF6] px-5 py-2.5 text-sm font-semibold text-[#800020] transition-colors hover:border-[#800020] dark:border-[#E5B869]/35 dark:bg-[#1C1216] dark:text-[#E5B869]"
              >
                {isEn
                  ? "Vote in Choice Awards"
                  : isHi
                    ? "पाठक पुरस्कार में वोट करें"
                    : "वाचकांच्या पुरस्कारात मत द्या"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
