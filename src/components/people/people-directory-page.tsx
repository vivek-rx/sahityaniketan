"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { EditableImage, EditableText } from "@/components/cms/editable";
import { useLanguage } from "@/context/language-context";
import {
  PEOPLE_PAGES,
  getPersonHref,
  type L3,
  type PeopleGroupSlug,
  type PersonEntry,
} from "@/lib/data/people";
import { hapticTap } from "@/lib/haptics";

interface PeoplePageShellProps {
  currentSlug: PeopleGroupSlug;
  eyebrow: L3;
  title: L3;
  subtitle: L3;
  children: React.ReactNode;
}

export function monogramFor(name: string, isEn: boolean): string {
  if (isEn) {
    const parts = name
      .replace(/\b(Shri|Smt|Mrs|Sau|Adv|Dr|Prof)\.?/gi, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "SN";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  const parts = name
    .replace(/(श्री\.?|सौ\.?|ॲड\.?|डॉ\.?|प्रा\.?|श्रीमती)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "सा";
  const a = Array.from(parts[0])[0] ?? "";
  const b = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] ?? "" : "";
  return b ? `${a}·${b}` : a;
}

/**
 * Clean editorial portrait card inspired by the reference:
 * Soft rounded square portrait frame (zero border clutter, zero floating pill over the face),
 * followed by left-aligned bold Name, muted Role, and optional calm description below.
 */
export function PeoplePortraitCard({
  person,
  photoUrl,
  description,
  portraitBg = "bg-[#EFEAE0] dark:bg-[#22171B]",
  monogramClass = "text-[#6E1220] dark:text-[#E5B869]",
}: {
  person: PersonEntry;
  photoUrl?: string;
  description?: string;
  portraitBg?: string;
  monogramClass?: string;
}) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const idx = isEn ? 2 : language === "hi" ? 1 : 0;
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const displayName = isEn ? person.nameEn : person.name;
  const displayRole = person.role[idx];
  const bioText = description ?? (person.bio ? person.bio[idx] : undefined);
  const profileHref = getPersonHref(person);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col"
    >
      {/* Clickable clean rounded square portrait frame -> dedicated read-only profile page */}
      <Link
        href={profileHref}
        onClick={() => hapticTap()}
        aria-label={`${displayName} — ${displayRole}`}
        className={`relative block aspect-square w-full overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#800020] dark:focus-visible:outline-[#E5B869] ${portraitBg}`}
      >
        {photoUrl ? (
          <EditableImage
            id={`people.${person.id}.photo`}
            src={photoUrl}
            alt={displayName}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center transition-transform duration-500 group-hover:scale-[1.03]">
            <span
              className={`${headingFont} text-4xl font-bold tracking-normal opacity-80 ${monogramClass}`}
            >
              {monogramFor(displayName, isEn)}
            </span>
          </div>
        )}
      </Link>

      {/* Left-aligned clean editorial text BELOW the image */}
      <div className="mt-4">
        <Link
          href={profileHref}
          onClick={() => hapticTap()}
          className="inline-block transition-colors group-hover:text-[#800020] dark:group-hover:text-[#E5B869]"
        >
          <EditableText
            id={`people.${person.id}.name`}
            value={displayName}
            as="h2"
            rich={false}
            className={`${headingFont} text-[16px] font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]`}
          />
        </Link>
        <EditableText
          id={`people.${person.id}.role`}
          value={displayRole}
          as="p"
          rich={false}
          className="mt-0.5 text-[13.5px] font-medium text-[#5C4E42] dark:text-[#C4B4A6]"
        />
        {bioText && (
          <EditableText
            id={`people.${person.id}.bio`}
            value={bioText}
            as="p"
            className="mt-2.5 text-[13.5px] leading-[1.68] text-[#6B5D51] dark:text-[#B8A699]"
          />
        )}
      </div>
    </motion.article>
  );
}

export function PeoplePageShell({
  currentSlug,
  eyebrow,
  title,
  subtitle,
  children,
}: PeoplePageShellProps) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const idx = isEn ? 2 : isHi ? 1 : 0;
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const otherPages = PEOPLE_PAGES.filter((p) => p.slug !== currentSlug);

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        <div className="section max-w-6xl py-16 sm:py-24">
          {/* Open, calm, unboxed editorial headline */}
          <div className="mx-auto max-w-3xl text-center">
            <EditableText
              id={`${currentSlug}.eyebrow`}
              value={eyebrow[idx]}
              as="p"
              rich={false}
              className={`mx-auto max-w-none text-center text-xs font-semibold text-[#800020] dark:text-[#E5B869] sm:text-sm ${
                isEn ? "uppercase tracking-wider" : "tracking-normal"
              }`}
            />

            <EditableText
              id={`${currentSlug}.title`}
              value={title[idx]}
              as="h1"
              rich={false}
              className={`${headingFont} mx-auto mt-3 text-3xl font-bold leading-[1.24] text-[#1E1915] dark:text-[#FAF2E8] sm:text-5xl`}
              style={{ textWrap: "balance" }}
            />

            <EditableText
              id={`${currentSlug}.subtitle`}
              value={subtitle[idx]}
              as="p"
              className="mx-auto mt-4 max-w-2xl text-center text-sm leading-[1.75] text-[#5C4E42] dark:text-[#C4B4A6] sm:text-[17px]"
            />
          </div>

          {/* Dedicated Page Grid */}
          <div className="mt-14 sm:mt-16">{children}</div>

          {/* Quiet links to the other separate people routes */}
          <section className="mt-20 border-t border-[#E5DAC6] pt-10 dark:border-[#2C1E23]">
            <p
              className={`mx-auto max-w-none text-center text-xs font-semibold text-[#7A6858] dark:text-[#B8A699] ${
                isEn ? "uppercase tracking-wider" : "tracking-normal"
              }`}
            >
              {isEn
                ? "Other Governance & Heritage Pages"
                : isHi
                  ? "अन्य नेतृत्व एवं विरासत पृष्ठ"
                  : "इतर नेतृत्व व वारसा विभाग"}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {otherPages.map((p) => (
                <Link
                  key={p.slug}
                  href={p.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D6C1] bg-[#FFFCF6] px-4 py-2 text-xs font-semibold text-[#1E1915] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#FAF2E8] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869] sm:text-sm"
                >
                  <span>{p.label[idx]}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
              <Link
                href="/history"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#800020] px-4 py-2 text-xs font-semibold text-[#FFF9F0] transition-colors hover:bg-[#66001A] sm:text-sm"
              >
                <span>
                  {isEn
                    ? "Introduction & History"
                    : isHi
                      ? "परिचय एवं इतिहास"
                      : "परिचय व इतिहास"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
