"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { EditableImage, EditableText } from "@/components/cms/editable";
import { monogramFor } from "@/components/people/people-directory-page";
import { useLanguage } from "@/context/language-context";
import { getCommitteePhotos } from "@/lib/actions/committee";
import {
  getAllPeopleRecords,
  getPersonBySlug,
} from "@/lib/data/people";

/**
 * Privacy-safe, read-only public profile page for any trustee, executive
 * committee member, 1962 founding trustee, 1945 founder, or early teacher.
 *
 * - Never displays private details (email, phone, home address).
 * - Never allows public visitors to post or edit content.
 * - Authorized super_admin / librarian can edit bio & portrait directly via
 *   the floating Live Edit Bar once the CMS migration is applied.
 */
export default function PersonProfilePage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const idx = isEn ? 2 : isHi ? 1 : 0;
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  const person = getPersonBySlug(slug);
  const [photos, setPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    getCommitteePhotos()
      .then((map) => {
        if (!cancelled) setPhotos(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!person) {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[60vh] items-center justify-center bg-[#FAF6EE] px-4 font-marathi-body dark:bg-[#120B0D]">
          <div className="max-w-md space-y-4 rounded-3xl border border-[#E5DAC6] bg-[#FFFCF6] p-8 text-center dark:border-[#332228] dark:bg-[#1A1215]">
            <h1 className={`${headingFont} text-2xl font-bold text-[#1E1915] dark:text-[#FAF2E8]`}>
              {t("व्यक्ती परिचय सापडला नाही", "व्यक्ति परिचय नहीं मिला", "Profile not found")}
            </h1>
            <Link
              href="/committee"
              className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2 text-xs font-bold text-white hover:bg-[#66001A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t("कार्यकारिणी मंडळाकडे परत जा", "कार्यकारिणी पर वापस", "Back to Committee")}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const siblings = getAllPeopleRecords().filter((p) => p.groupHref === person.groupHref);
  const pos = siblings.findIndex((p) => p.slug === person.slug);
  const prevPerson = pos > 0 ? siblings[pos - 1] : null;
  const nextPerson = pos >= 0 && pos < siblings.length - 1 ? siblings[pos + 1] : null;

  const displayName = isEn ? person.nameEn : person.name;
  const displayRole = person.role[idx];
  const groupName = person.groupLabel[idx];
  const termText = person.termLabel ? person.termLabel[idx] : "";
  const photoUrl = person.photoSlug ? photos[person.photoSlug] : undefined;

  const defaultOverview = person.bio
    ? person.bio[idx]
    : isEn
      ? `${displayName} serves Sahitya Niketan Public Library, Ambajogai as ${displayRole} under the ${groupName}. Detailed public biography notes are maintained exclusively by the library administration.`
      : isHi
        ? `${displayName} साहित्य निकेतन सार्वजनिक पुस्तकालय, अंबाजोगाई में ${groupName} के अंतर्गत ${displayRole} के रूप में सेवारत हैं। विस्तृत सार्वजनिक परिचय केवल पुस्तकालय प्रशासन द्वारा अद्यतन किया जाता है।`
        : `${displayName} हे साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई येथे ${groupName} अंतर्गत ${displayRole} म्हणून कार्यरत आहेत. अधिक माहिती केवळ ग्रंथालय प्रशासनामार्फत अधिकृतरीत्या अद्ययावत केली जाते.`;

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        <div className="section max-w-5xl py-12 sm:py-20">
          {/* Back Link */}
          <Link
            href={person.groupHref}
            className="inline-flex items-center gap-2 rounded-full border border-[#E2D6C1] bg-[#FFFCF6] px-4 py-1.5 text-xs font-semibold text-[#5C4E42] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#C4B4A6] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{groupName}</span>
          </Link>

          {/* Clean Asymmetric Editorial Profile (compact side-by-side on mobile; untouched 12-col on desktop) */}
          <div className="mt-7 grid grid-cols-[100px_minmax(0,1fr)] items-start gap-x-4 gap-y-5 sm:mt-8 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-x-6 md:mt-10 md:grid-cols-12 md:gap-x-14 md:gap-y-0">
            {/* Portrait Column */}
            <div className="col-start-1 row-start-1 md:col-span-5 md:row-span-2">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#E5DAC6] bg-[#EFE9DF] dark:border-[#332228] dark:bg-[#22171B] md:rounded-2xl">
                {photoUrl ? (
                  <EditableImage
                    id={`people.${person.id}.photo`}
                    src={photoUrl}
                    alt={displayName}
                    priority
                    sizes="(max-width: 639px) 100px, (max-width: 767px) 132px, 380px"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F3ECE1] via-[#EAE0D0] to-[#E0D2BC] dark:from-[#2C1A20] dark:via-[#221419] dark:to-[#190F12]">
                    <span
                      className={`${headingFont} text-3xl font-bold text-[#6E1220] opacity-85 dark:text-[#E5B869] sm:text-4xl md:text-6xl`}
                    >
                      {monogramFor(displayName, isEn)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Resume Header Block (beside portrait on mobile; right column top on desktop) */}
            <header className="col-start-2 row-start-1 self-center border-0 pb-0 md:col-span-7 md:col-start-6 md:self-start md:border-b-2 md:border-[#800020] md:pb-6 md:pt-1 dark:md:border-[#E5B869]">
              <p
                className={`text-[11px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-xs md:text-[13px] ${
                  isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
                }`}
              >
                {groupName}
                {termText ? ` · ${termText}` : ""}
              </p>

              <EditableText
                id={`people.${person.id}.name`}
                value={displayName}
                as="h1"
                rich={false}
                className={`${headingFont} mt-1.5 text-[23px] font-bold leading-[1.22] text-[#1E1915] dark:text-[#FAF2E8] sm:text-3xl md:mt-2.5 md:text-[46px]`}
                style={{ textWrap: "balance" }}
              />

              <EditableText
                id={`people.${person.id}.role`}
                value={displayRole}
                as="p"
                rich={false}
                className="mt-1 font-marathi-body text-[15px] font-bold text-[#5C4E42] dark:text-[#D5C2B4] sm:text-lg md:mt-2 md:text-xl"
              />
            </header>

            {/* Public Profile Copy Column — full-width below header on mobile; right column on desktop */}
            <div className="col-span-2 row-start-2 border-t-2 border-[#800020] pt-5 dark:border-[#E5B869] md:col-span-7 md:col-start-6 md:row-start-2 md:border-t-0 md:pt-0">
              {/* Public Institutional Details Row (resume summary line — strictly non-private) */}
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3.5 border-b border-[#E5DAC6] pb-5 dark:border-[#2C1E23] sm:grid-cols-3 md:mt-6 md:gap-y-4 md:pb-6">
                <div>
                  <dt
                    className={`text-[11px] font-bold text-[#8C6508] dark:text-[#E5B869] ${
                      isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
                    }`}
                  >
                    {t("पद", "पद", "Position")}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#1E1915] dark:text-[#FAF2E8]">
                    {displayRole}
                  </dd>
                </div>
                <div>
                  <dt
                    className={`text-[11px] font-bold text-[#8C6508] dark:text-[#E5B869] ${
                      isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
                    }`}
                  >
                    {t("विभाग", "विभाग", "Body")}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#1E1915] dark:text-[#FAF2E8]">
                    {groupName}
                  </dd>
                </div>
                {termText && (
                  <div>
                    <dt
                      className={`text-[11px] font-bold text-[#8C6508] dark:text-[#E5B869] ${
                        isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
                      }`}
                    >
                      {t("कार्यकाल", "कार्यकाल", "Term")}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#1E1915] dark:text-[#FAF2E8]">
                      {termText.replace(/^(कार्यकाल|Term)\s*:?\s*/i, "")}
                    </dd>
                  </div>
                )}
              </dl>

              {/* Section 1: About & Role (bold resume-style heading with underline rule) */}
              <section className="mt-8">
                <h2
                  className={`flex items-center gap-2.5 border-b border-[#D8C9B0] pb-2 font-marathi-body text-[17px] font-bold text-[#800020] dark:border-[#3A282E] dark:text-[#E5B869] sm:text-lg ${
                    isEn ? "uppercase tracking-[0.06em]" : "tracking-normal"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]"
                  />
                  <span>{t("परिचय व कार्य", "परिचय एवं कार्य", "About & Role")}</span>
                </h2>

                <EditableText
                  id={`people.${person.id}.bio`}
                  value={defaultOverview}
                  as="p"
                  className="mt-4 max-w-2xl text-[15.5px] leading-[1.85] text-[#3B3027] dark:text-[#E2D6C8] sm:text-[16.5px]"
                />
              </section>

              {/* Section 2: Key Contributions / Highlights (when present) */}
              {person.highlights && person.highlights.length > 0 && (
                <section className="mt-8">
                  <h2
                    className={`flex items-center gap-2.5 border-b border-[#D8C9B0] pb-2 font-marathi-body text-[17px] font-bold text-[#800020] dark:border-[#3A282E] dark:text-[#E5B869] sm:text-lg ${
                      isEn ? "uppercase tracking-[0.06em]" : "tracking-normal"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]"
                    />
                    <span>
                      {t("प्रमुख योगदान", "प्रमुख योगदान", "Key Contributions")}
                    </span>
                  </h2>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {person.highlights.map((h) => (
                      <li
                        key={h[2]}
                        className="rounded-full border border-[#E5DAC6] bg-[#FFFCF6] px-3.5 py-1.5 text-xs font-semibold text-[#5C1A1F] dark:border-[#332228] dark:bg-[#1E1418] dark:text-[#E5B869]"
                      >
                        {h[idx]}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Quiet Privacy Notice */}
              <p className="mt-10 rounded-xl border border-[#E8DEC9] bg-[#FFFCF6] px-4 py-3 text-xs leading-relaxed text-[#7A6858] dark:border-[#2C1E23] dark:bg-[#1A1215] dark:text-[#B8A699]">
                {t(
                  "गोपनीयतेच्या कारणास्तव वैयक्तिक संपर्क तपशील येथे प्रदर्शित केलेले नाहीत. अधिकृत पत्रव्यवहारासाठी कृपया ग्रंथालय कार्यालयाशी संपर्क साधा.",
                  "गोपनीयता के कारण व्यक्तिगत संपर्क विवरण यहाँ प्रदर्शित नहीं किए गए हैं। आधिकारिक संपर्क हेतु पुस्तकालय कार्यालय से संपर्क करें।",
                  "For privacy, personal contact details are not published on this page. For official correspondence, please reach the library office directly."
                )}
              </p>
            </div>
          </div>

          {/* Prev / Next Member Navigation within the same group */}
          {(prevPerson || nextPerson) && (
            <nav
              aria-label={t("इतर सदस्य", "अन्य सदस्य", "Other members")}
              className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DAC6] pt-8 dark:border-[#2C1E23]"
            >
              {prevPerson ? (
                <Link
                  href={`/people/${encodeURIComponent(prevPerson.slug)}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C4E42] transition-colors hover:text-[#800020] dark:text-[#C4B4A6] dark:hover:text-[#E5B869]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{isEn ? prevPerson.nameEn : prevPerson.name}</span>
                </Link>
              ) : (
                <span />
              )}

              {nextPerson && (
                <Link
                  href={`/people/${encodeURIComponent(nextPerson.slug)}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C4E42] transition-colors hover:text-[#800020] dark:text-[#C4B4A6] dark:hover:text-[#E5B869]"
                >
                  <span>{isEn ? nextPerson.nameEn : nextPerson.name}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
