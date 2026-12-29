"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Library, BookOpen, Trophy } from "lucide-react";
import { Navbar, Footer, PageHeader } from "@/components/layout";
import { useLanguage } from "@/context/language-context";
import { CATEGORY_EN as EN_LABELS } from "@/lib/book-titles";

export interface GenreGroup {
  category: string;
  count: number;
  covers: string[];
}

/** Warm heritage palette — keeps every genre card inside the maroon/gold system. */
const CARD_STYLES = [
  "from-[#66001A] via-[#800020] to-[#3F0710] text-[#FFF9F0]",
  "from-[#3F0A15] via-[#55101E] to-[#26050B] text-[#FFF9F0]",
  "from-[#8A6428] via-[#9C7633] to-[#5A4216] text-[#FFF9F0]",
  "from-[#4A1B24] via-[#632734] to-[#2E0D14] text-[#FFF9F0]",
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: 0.1 } },
};
const cardAnim = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 210, damping: 22 },
  },
};

export function GenresClient({ groups }: { groups: GenreGroup[] }) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  const totalBooks = groups.reduce((s, g) => s + g.count, 0);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FAF8F5] dark:bg-[#120B0D] transition-colors">
        <PageHeader
          title={t(
            "ग्रंथश्रेणी व विषयसंग्रह",
            "पुस्तक श्रेणियाँ और विषय संग्रह",
            "Genres & Subject Collections"
          )}
          subtitle={t(
            "ग्रंथालयाच्या अभिलेखागारातील संग्रह विषयानुसार शोधा — प्रत्येक श्रेणीतील उपलब्ध ग्रंथ पाहा.",
            "लाइब्रेरी संग्रह को विषय के अनुसार खोजें — हर श्रेणी की उपलब्ध पुस्तकें देखें.",
            "Explore the library's archive by subject — see the books available in every category."
          )}
          categoryBadge={t("विषयानुसार संग्रह", "विषय के अनुसार संग्रह", "Browse by Subject")}
          backgroundImage="/images/real/library_cupboards.png"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5B869]/25 bg-[#2A060C]/55 px-4 py-2 text-xs font-semibold text-[#F5EBDD]/90 backdrop-blur-sm">
            <Library className="h-4 w-4 text-[#E5B869]" />
            {groups.length} {t("श्रेणी", "श्रेणियाँ", "genres")} • {totalBooks}{" "}
            {t("ग्रंथ", "पुस्तकें", "books")}
          </span>
          <Link
            href="/awards"
            className="group inline-flex items-center gap-2 rounded-full bg-[#E5B869] px-4 py-2 text-xs font-bold text-[#3A040B] shadow-sm transition-colors hover:bg-[#F4D98C] sm:text-sm"
          >
            <Trophy className="h-4 w-4" />
            {t(
              "वाचकांचा निवड पुरस्कार — मतदान करा",
              "पाठकों की पसंद पुरस्कार — वोट करें",
              "Readers' Choice Awards — Vote now"
            )}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </PageHeader>

        {/* ── Genre card grid ── */}
        <section className="px-4 sm:px-6 py-12 sm:py-16 pb-20">
          {groups.length === 0 ? (
            <div className="max-w-lg mx-auto text-center py-24 space-y-4">
              <BookOpen className="w-12 h-12 mx-auto text-stone-300 dark:text-stone-600" />
              <h3 className="font-marathi-heading text-lg font-bold text-stone-700 dark:text-stone-300">
                {t("श्रेणी उपलब्ध नाहीत", "कोई श्रेणी उपलब्ध नहीं", "No genres available yet")}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {t(
                  "ग्रंथ जोडल्यावर श्रेणी येथे दिसतील.",
                  "पुस्तक जोड़ने के बाद श्रेणियाँ यहाँ दिखेंगी.",
                  "Genres will appear here once books are added to the catalogue."
                )}
              </p>
            </div>
          ) : (
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
            >
              {groups.map((g, idx) => {
                const style = CARD_STYLES[idx % CARD_STYLES.length];
                const en = EN_LABELS[g.category];
                return (
                  <motion.div key={g.category} variants={cardAnim} whileHover={{ y: -6 }} className="h-full">
                    <Link
                      href={`/catalogue?category=${encodeURIComponent(g.category)}`}
                      className={`group relative flex flex-col h-full overflow-hidden rounded-3xl border border-[#E5B869]/20 bg-gradient-to-br ${style} p-5 shadow-sm hover:shadow-xl transition-shadow duration-300`}
                    >
                      {/* decorative arc */}
                      <div
                        aria-hidden
                        className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-white/10 group-hover:scale-125 transition-transform duration-500"
                      />
                      <div
                        aria-hidden
                        className="absolute -bottom-14 -left-8 w-24 h-24 rounded-full bg-white/5 group-hover:scale-110 transition-transform duration-500"
                      />

                      {/* fanned covers */}
                      <div className="relative h-32 sm:h-36 mb-4 shrink-0">
                        {g.covers.length > 0 ? (
                          g.covers.map((cover, ci) => (
                            <motion.div
                              key={cover + ci}
                              className="absolute top-1/2 left-1/2 w-20 h-28 -translate-x-1/2 -translate-y-1/2 rounded-lg overflow-hidden shadow-lg ring-1 ring-black/10 bg-white/80"
                              style={{
                                rotate: (ci - (g.covers.length - 1) / 2) * 9,
                                x: (ci - (g.covers.length - 1) / 2) * 22,
                                zIndex: ci,
                              }}
                              whileHover={{ scale: 1.08, rotate: 0 }}
                              transition={{ type: "spring", stiffness: 260, damping: 18 }}
                            >
                              <Image
                                src={cover}
                                alt=""
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            </motion.div>
                          ))
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen className="w-10 h-10 text-white/40" />
                          </div>
                        )}
                      </div>

                      <h2 className="font-marathi-heading text-base sm:text-lg font-extrabold leading-snug text-[#FFF9F0]">
                        {isEn ? en || g.category : g.category}
                      </h2>
                      {en && !isEn && (
                        <p className="text-[11px] font-medium text-white/70 mt-0.5">
                          {en}
                        </p>
                      )}
                      {en && isEn && (
                        <p className="text-[11px] font-medium text-white/70 mt-0.5">
                          {g.category}
                        </p>
                      )}

                      <div className="mt-auto pt-4 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[11px] font-bold">
                          {g.count} {t("ग्रंथ", "पुस्तकें", "books")}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white/80 group-hover:text-white transition-colors">
                          {t("पहा", "देखें", "Browse")}
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
