"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { EditableImage, EditableText } from "@/components/cms/editable";
import { useLanguage } from "@/context/language-context";
import { FOUNDERS_1945 } from "@/lib/data/people";

const DEVA_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
function toLocaleDigits(n: number, isEn: boolean): string {
  const padded = String(n).padStart(2, "0");
  if (isEn) return padded;
  return padded.replace(/[0-9]/g, (d) => DEVA_DIGITS[Number(d)]);
}

export default function FoundersPage() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const idx = isEn ? 2 : isHi ? 1 : 0;
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        {/* 1. Opening Hero — Real 1945 Inscription Plaque + Founding Story */}
        <section className="border-b border-[#E5DAC6] bg-gradient-to-b from-[#F5EDE0] to-[#FAF6EE] dark:border-[#2C1E23] dark:from-[#1A1014] dark:to-[#120B0D]">
          <div className="section max-w-6xl py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left: Editorial Story */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7"
              >
                <EditableText
                  id="founders.hero.eyebrow"
                  value={
                    isEn
                      ? "1 August 1945 • Where It All Began"
                      : isHi
                        ? "१ अगस्त १९४५ • जहाँ से सब कुछ शुरू हुआ"
                        : "१ ऑगस्ट १९४५ • जिथून ही ज्ञानयात्रा सुरू झाली"
                  }
                  as="p"
                  rich={false}
                  className={`text-xs font-semibold text-[#800020] dark:text-[#E5B869] sm:text-sm ${
                    isEn ? "uppercase tracking-wider" : "tracking-normal"
                  }`}
                />

                <EditableText
                  id="founders.hero.title"
                  value={
                    isEn
                      ? "The Seven Founders of Sahitya Niketan"
                      : isHi
                        ? "साहित्य निकेतन के सात संस्थापक"
                        : "साहित्य निकेतनचे सात संस्थापक"
                  }
                  as="h1"
                  rich={false}
                  className={`${headingFont} mt-3 text-3xl font-bold leading-[1.24] text-[#1E1915] dark:text-[#FAF2E8] sm:text-5xl`}
                  style={{ textWrap: "balance" }}
                />

                <EditableText
                  id="founders.hero.body"
                  value={
                    isEn
                      ? "During the difficult pre-liberation era of Hyderabad State, on the death anniversary of Lokmanya Tilak (1 August 1945), seven determined young citizens of Ambajogai came together with a bold promise: to protect Marathi language, awaken civic consciousness, and give their town a free home for books."
                      : isHi
                        ? "हैदराबाद रियासत के कठिन दौर में, लोकमान्य तिलक पुण्यतिथि (१ अगस्त १९४५) के दिन अंबाजोगाई के सात ध्येयवादी युवाओं ने एक पावन संकल्प लिया — मराठी भाषा की रक्षा, लोकजागृति और शहर के लिए एक मुक्त पुस्तकालय की स्थापना।"
                        : "हैदराबाद संस्थानातील कठीण पारतंत्र्याच्या काळात, लोकमान्य टिळक पुण्यतिथीच्या दिवशी (१ ऑगस्ट १९४५) अंबाजोगाईतील सात ध्येयवादी तरुणांनी एक धाडसी संकल्प केला — मराठी भाषेचे जतन, लोकजागृती आणि शहराला स्वतःचे मुक्त ग्रंथालय देण्याचा."
                  }
                  as="p"
                  className="mt-5 max-w-xl text-[15px] leading-[1.88] text-[#4A4139] dark:text-[#D5C2B4] sm:text-[17px]"
                />

                {/* Founding Motto Rule */}
                <div className="mt-7 border-l-2 border-[#800020] pl-5 dark:border-[#E5B869]">
                  <p
                    className={`text-xs font-semibold text-[#8C6508] dark:text-[#E5B869] ${
                      isEn ? "uppercase tracking-wider" : "tracking-normal"
                    }`}
                  >
                    {isEn
                      ? "Their Founding Motto"
                      : isHi
                        ? "उनका मूल ध्येय वाक्य"
                        : "त्यांचे मूळ ब्रीदवाक्य"}
                  </p>
                  <p
                    className={`${headingFont} mt-1 text-xl font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-2xl`}
                  >
                    {isEn
                      ? "“Ek Hriday Ho Bharat Janani”"
                      : "“एक हृदय हो भारत जननी”"}
                  </p>
                </div>
              </motion.div>

              {/* Right: Authentic 1945 Inauguration Plaque Photograph */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5"
              >
                <figure className="overflow-hidden rounded-2xl border border-[#DFD2BC] bg-[#FFFCF6] p-2.5 shadow-[0_20px_50px_-28px_rgba(45,18,12,0.38)] dark:border-[#332228] dark:bg-[#1C1216]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#EAE0CE]">
                    <EditableImage
                      id="founders.hero.photo"
                      src="/images/real/library_vintage_books.webp"
                      alt={
                        isEn
                          ? "Vintage archival books preserved at Sahitya Niketan Library"
                          : isHi
                            ? "साहित्य निकेतन में संरक्षित दुर्लभ ऐतिहासिक ग्रंथ"
                            : "साहित्य निकेतनमध्ये जतन केलेले दुर्मीळ ऐतिहासिक ग्रंथ"
                      }
                      priority
                      sizes="(max-width: 1024px) 100vw, 440px"
                      className="object-cover"
                    />
                  </div>
                  <EditableText
                    id="founders.hero.caption"
                    value={
                      isEn
                        ? "Preserved archival collection built on the foundation laid on 1 August 1945"
                        : isHi
                          ? "१ अगस्त १९४५ को रखी गई नींव पर संजोया गया दुर्लभ ग्रंथ संग्रह"
                          : "१ ऑगस्ट १९४५ रोजी रचलेल्या पायावर उभा असलेला दुर्मीळ ग्रंथसंग्रह"
                    }
                    as="figcaption"
                    className="px-2 pb-1.5 pt-3 text-center text-xs font-medium text-[#6B5D51] dark:text-[#C4B4A6]"
                  />
                </figure>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. Commemorative Roll of Honour Ledger (zero empty avatar boxes) */}
        <section className="section max-w-4xl py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p
              className={`mx-auto max-w-none text-center text-xs font-semibold text-[#800020] dark:text-[#E5B869] sm:text-sm ${
                isEn ? "uppercase tracking-wider" : "tracking-normal"
              }`}
            >
              {isEn
                ? "Roll of Honour • 1945"
                : isHi
                  ? "गौरव नामपट्ट • १९४५"
                  : "गौरव शिलालेख • १९४५"}
            </p>
            <h2
              className={`${headingFont} mx-auto mt-2.5 text-2xl font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl`}
              style={{ textWrap: "balance" }}
            >
              {isEn
                ? "Names Carved Into Our Beginning"
                : isHi
                  ? "आरंभ के स्तंभ — सातों नाम"
                  : "प्रारंभाचे सात आधारस्तंभ"}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-[#5C4E42] dark:text-[#C4B4A6]">
              {isEn
                ? "Individual photographs from 1945 are not preserved in the archive; their names are honored here as a permanent memorial roll."
                : isHi
                  ? "१९४५ के व्यक्तिगत छायाचित्र अभिलेखागार में उपलब्ध नहीं हैं; उनके पावन नाम यहाँ स्थायी स्मृति-पट्ट के रूप में अंकित हैं।"
                  : "१९४५ मधील वैयक्तिक छायाचित्रे उपलब्ध नसल्याने, त्यांची नावे येथे एका स्थायी स्मृती शिलालेखाप्रमाणे जतन केली आहेत."}
            </p>
          </div>

          {/* Framed Broadsheet Plaque */}
          <div className="mt-10 rounded-3xl border border-[#C5A059]/45 bg-[#FFFCF6] p-3 shadow-[0_20px_54px_-30px_rgba(45,18,12,0.3)] dark:border-[#E5B869]/30 dark:bg-[#191014] sm:p-5">
            <div className="rounded-2xl border border-[#E7DAC3] px-5 py-3 dark:border-[#332228] sm:px-9 sm:py-5">
              {/* Top Ornament */}
              <div className="flex items-center justify-center gap-3 pb-4 pt-2 text-[#8C6508] dark:text-[#E5B869]">
                <span className="h-px w-12 bg-[#C5A059]/55" />
                <span className="text-xs font-bold">
                  {isEn ? "1 · VIII · 1945" : "१ · ८ · १९४५"}
                </span>
                <span className="h-px w-12 bg-[#C5A059]/55" />
              </div>

              {/* Dignified Numbered Ledger Rows */}
              <ol className="divide-y divide-[#ECE2D1] dark:divide-[#2C1E23]">
                {FOUNDERS_1945.map((founder, i) => {
                  const displayName = isEn ? founder.nameEn : founder.name;
                  const role = founder.role[idx];
                  const isFirst = i === 0;
                  return (
                    <motion.li
                      key={founder.id}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.36,
                        delay: i * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="group -mx-3 flex flex-col justify-between gap-1 rounded-xl px-3 py-5 transition-colors hover:bg-[#FAF3E6]/90 dark:hover:bg-[#24161B] sm:flex-row sm:items-baseline sm:gap-6 sm:px-4"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span
                          className={`${headingFont} w-7 shrink-0 text-sm font-bold tabular-nums text-[#8C6508] dark:text-[#E5B869]`}
                        >
                          {toLocaleDigits(i + 1, isEn)}
                        </span>
                        <span
                          className={`${headingFont} text-xl font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-[23px] ${
                            isFirst ? "text-[#5A0A1A] dark:text-[#F4D98C]" : ""
                          }`}
                        >
                          {displayName}
                        </span>
                      </div>

                      <span className="pl-11 text-xs font-medium text-[#6B5D51] dark:text-[#C4B4A6] sm:pl-0 sm:text-right sm:text-sm">
                        {role}
                      </span>
                    </motion.li>
                  );
                })}
              </ol>

              {/* Bottom Inscription Line */}
              <p className="mx-auto mt-2 max-w-none border-t border-[#ECE2D1] pb-2 pt-5 text-center text-xs font-medium text-[#7A6858] dark:border-[#2C1E23] dark:text-[#B8A699]">
                {isEn
                  ? "Sahitya Niketan Sarvajanik Granthalaya • Ambajogai, Maharashtra"
                  : isHi
                    ? "साहित्य निकेतन सार्वजनिक ग्रंथालय • अंबाजोगाई, महाराष्ट्र"
                    : "साहित्य निकेतन सार्वजनिक ग्रंथालय • अंबाजोगाई, महाराष्ट्र"}
              </p>
            </div>
          </div>

          {/* Quiet Navigation to Next Chapters of the People Story */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/early-teachers"
              className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BC] bg-[#FFFCF6] px-5 py-2.5 text-sm font-semibold text-[#1E1915] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#FAF2E8] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
            >
              <span>
                {isEn
                  ? "Next: Early Teachers (1945–55)"
                  : isHi
                    ? "आगे: प्रारंभिक शिक्षक (१९४५–५५)"
                    : "पुढे: प्रारंभीचे शिक्षक (१९४५–५५)"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/founding-trustees"
              className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BC] bg-[#FFFCF6] px-5 py-2.5 text-sm font-semibold text-[#1E1915] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#FAF2E8] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
            >
              <span>
                {isEn
                  ? "1962 Founding Trustees"
                  : isHi
                    ? "१९६२ के प्रथम न्यासी"
                    : "१९६२ चे पहिले विश्वस्त"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/history"
              className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2.5 text-sm font-semibold text-[#FFF9F0] transition-colors hover:bg-[#66001A]"
            >
              <span>
                {isEn
                  ? "Read Full History"
                  : isHi
                    ? "संपूर्ण इतिहास पढ़ें"
                    : "संपूर्ण इतिहास वाचा"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
