"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Pin } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { useLanguage } from "@/context/language-context";
import { getPosts } from "@/lib/actions/posts";
import { getNotices } from "@/lib/actions/notices";
import { hapticSelect, hapticTap } from "@/lib/haptics";

type UpdateCategory = "all" | "notice" | "news" | "article";

interface UpdateItem {
  id: string;
  slug?: string | null;
  categoryKey: Exclude<UpdateCategory, "all">;
  title: string;
  dateLabel: string;
  timestamp: number;
  categoryLabel: { mr: string; hi: string; en: string };
  isPinned: boolean;
  body: string;
}

const FALLBACK_UPDATES: UpdateItem[] = [
  {
    id: "notice-study-timings",
    categoryKey: "notice",
    isPinned: true,
    timestamp: Date.now(),
    title: "वातानुकूलित अभ्यासिका व वाचनालय वेळ सूचना",
    dateLabel: "2026",
    categoryLabel: { mr: "सूचना", hi: "सूचना", en: "Notice" },
    body: "सर्व वाचक व विद्यार्थ्यांच्या माहितीस्तव, ग्रंथालयाचे दैनिक वृत्तपत्र दालन सकाळी ७:०० ते रात्री ८:३० वाजेपर्यंत सुरू राहील. वातानुकूलित अभ्यासिका सकाळी ६:०० ते रात्री १०:०० पर्यंत सुरू असून, स्पर्धा परीक्षा संदर्भ पुस्तकांचा लाभ घेण्याचे आवाहन करण्यात येत आहे.",
  },
  {
    id: "notice-catalogue-update",
    categoryKey: "news",
    isPinned: false,
    timestamp: Date.now() - 86400000,
    title: "ऑनलाइन ग्रंथसूची सुरू: नोंदी टप्प्याटप्प्याने समाविष्ट",
    dateLabel: "2026",
    categoryLabel: { mr: "बातमी", hi: "समाचार", en: "News" },
    body: "साहित्य निकेतनची ऑनलाइन ग्रंथसूची सुरू झाली आहे. ग्रंथालयातील ३९,९५३ मुद्रित ग्रंथांची नोंदणी टप्प्याटप्प्याने या डिजिटल कॅटलॉगमध्ये समाविष्ट होत आहे. वाचक लेखक, शीर्षक व विषयानुसार ऑनलाइन शोध घेऊ शकतात.",
  },
];

function classifyCategory(raw: string, source: "notice" | "post"): {
  key: Exclude<UpdateCategory, "all">;
  label: { mr: string; hi: string; en: string };
} {
  const c = (raw || "").toLowerCase();
  if (source === "notice" || c === "notice") {
    return { key: "notice", label: { mr: "सूचना", hi: "सूचना", en: "Notice" } };
  }
  if (c === "blog" || c === "story") {
    return { key: "article", label: { mr: "विशेष लेख", hi: "विशेष लेख", en: "Article" } };
  }
  return { key: "news", label: { mr: "बातमी", hi: "समाचार", en: "News" } };
}

export default function NewsPage() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);
  const locale = isEn ? "en-IN" : isHi ? "hi-IN" : "mr-IN";

  const [items, setItems] = useState<UpdateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<UpdateCategory>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [dbPosts, dbNotices] = await Promise.all([getPosts("published"), getNotices()]);
        const list: UpdateItem[] = [];

        if (Array.isArray(dbNotices)) {
          dbNotices.forEach((n: any, idx: number) => {
            const ts = n.created_at ? new Date(n.created_at).getTime() : 0;
            const cat = classifyCategory(n.category, "notice");
            list.push({
              id: n.id || `notice-${idx}`,
              slug: null,
              categoryKey: cat.key,
              categoryLabel: cat.label,
              isPinned: n.priority === "pinned" || n.priority === "urgent",
              title: n.title || "",
              dateLabel: ts
                ? new Date(ts).toLocaleDateString(locale, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : t("अधिकृत सूचना", "आधिकारिक सूचना", "Official"),
              timestamp: ts,
              body: n.content || "",
            });
          });
        }

        if (Array.isArray(dbPosts)) {
          dbPosts.forEach((p: any, idx: number) => {
            const ts = p.published_at
              ? new Date(p.published_at).getTime()
              : p.created_at
                ? new Date(p.created_at).getTime()
                : 0;
            const cat = classifyCategory(p.category, "post");
            list.push({
              id: p.id || `post-${idx}`,
              slug: p.slug || null,
              categoryKey: cat.key,
              categoryLabel: cat.label,
              isPinned: Boolean(p.is_pinned),
              title: p.title || "",
              dateLabel: ts
                ? new Date(ts).toLocaleDateString(locale, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : t("अद्यतन", "अद्यतन", "Update"),
              timestamp: ts,
              body: p.excerpt || p.content || "",
            });
          });
        }

        list.sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.timestamp - a.timestamp);
        if (!cancelled) {
          setItems(list.length > 0 ? list : FALLBACK_UPDATES);
        }
      } catch {
        if (!cancelled) setItems(FALLBACK_UPDATES);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((i) => i.categoryKey === activeFilter);
  }, [items, activeFilter]);

  const pinnedCount = useMemo(() => items.filter((i) => i.isPinned).length, [items]);
  const latestDate = items[0]?.dateLabel || "—";

  const tabs: { id: UpdateCategory; label: string }[] = [
    { id: "all", label: t("सर्व", "सभी", "All") },
    { id: "notice", label: t("सूचना", "सूचनाएँ", "Notices") },
    { id: "news", label: t("बातम्या", "समाचार", "News") },
    { id: "article", label: t("विशेष लेख", "विशेष लेख", "Articles") },
  ];

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        {/* 1. Editorial Hero + Live Stat Strip */}
        <section className="section max-w-6xl pb-12 pt-14 sm:pb-16 sm:pt-20">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <p
                className={`text-xs font-semibold text-[#800020] dark:text-[#E5B869] sm:text-sm ${
                  isEn ? "uppercase tracking-wider" : "tracking-normal"
                }`}
              >
                {t(
                  "अधिकृत घडामोडी • अंबाजोगाई",
                  "आधिकारिक गतिविधियाँ • अंबाजोगाई",
                  "Official Dispatches • Ambajogai"
                )}
              </p>

              <h1
                className={`${headingFont} mt-3 text-4xl font-bold leading-[1.16] text-[#1E1915] dark:text-[#FAF2E8] sm:text-6xl`}
                style={{ textWrap: "balance" }}
              >
                {t(
                  "बातम्या, परिपत्रके व सूचना",
                  "समाचार, परिपत्र एवं सूचनाएँ",
                  "Library Updates & Notices"
                )}
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-[1.82] text-[#5C4E42] dark:text-[#C4B4A6] sm:text-[17px]">
                {t(
                  "ग्रंथालयातील नवीन परिपत्रके, व्याख्यानमाला, ग्रंथ आगमन आणि वाचकांसाठीच्या सर्व महत्त्वाच्या घोषणा एकाच शांत, स्वच्छ पानावर.",
                  "पुस्तकालय के नवीन परिपत्र, व्याख्यानमाला, पुस्तक आगमन और पाठकों के लिए सभी महत्वपूर्ण घोषणाएँ एक ही शांत, स्वच्छ पृष्ठ पर।",
                  "Every official circular, lecture announcement, new acquisition, and reading-room notice — published straight from the library desk."
                )}
              </p>
            </motion.div>

            {/* Right: 3 Crisp Live Stat Tiles */}
            <motion.dl
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-3 gap-3 lg:col-span-5"
            >
              <div className="rounded-2xl border border-[#DFD2BC] bg-[#FFFCF6] p-4 dark:border-[#332228] dark:bg-[#1A1215]">
                <dt className="text-[11px] font-semibold text-[#7A6858] dark:text-[#B8A699]">
                  {t("एकूण नोंदी", "कुल अपडेट", "Updates")}
                </dt>
                <dd className={`${headingFont} mt-1.5 text-3xl font-bold tabular-nums text-[#800020] dark:text-[#E5B869]`}>
                  {loading ? "—" : items.length}
                </dd>
              </div>
              <div className="rounded-2xl border border-[#DFD2BC] bg-[#FFFCF6] p-4 dark:border-[#332228] dark:bg-[#1A1215]">
                <dt className="text-[11px] font-semibold text-[#7A6858] dark:text-[#B8A699]">
                  {t("महत्त्वाचे", "प्रमुख", "Pinned")}
                </dt>
                <dd className={`${headingFont} mt-1.5 text-3xl font-bold tabular-nums text-[#1E1915] dark:text-[#FAF2E8]`}>
                  {loading ? "—" : pinnedCount}
                </dd>
              </div>
              <div className="rounded-2xl border border-[#DFD2BC] bg-[#FFFCF6] p-4 dark:border-[#332228] dark:bg-[#1A1215]">
                <dt className="text-[11px] font-semibold text-[#7A6858] dark:text-[#B8A699]">
                  {t("शेवटचे अद्यतन", "ताज़ा अपडेट", "Latest")}
                </dt>
                <dd className="mt-2 truncate text-xs font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-[13px]">
                  {loading ? "—" : latestDate}
                </dd>
              </div>
            </motion.dl>
          </div>
        </section>

        {/* 2. Signature High-Contrast Editorial Bar (adapted from Orvante into deep plum & gold) */}
        <div className="border-y border-[#3D1A23] bg-[#1B0C11] text-[#FAF2E8]">
          <div className="section flex max-w-6xl flex-wrap items-center justify-between gap-3 py-5 text-xs font-semibold">
            <span className="text-[#E5B869]">
              {isEn ? "EST 1945" : "स्थापना 1945"}
            </span>
            <span className="text-[#D5C2B4]">
              {t(
                "अखंड ज्ञानसेवा · अद्ययावत माहिती · पारदर्शी प्रशासन",
                "अविरल ज्ञानसेवा · अद्यतन सूचना · पारदर्शी प्रशासन",
                "Public Knowledge · Live Updates · Transparent Governance"
              )}
            </span>
            <span className="text-[#B8A699]">
              {isEn ? "GRADE ‘A’ · AMBAJOGAI" : "वर्ग ‘अ’ · अंबाजोगाई"}
            </span>
          </div>
        </div>

        {/* 3. Filter Pill Bar + Chronological Editorial Dispatch Ledger */}
        <section className="section max-w-6xl py-12 sm:py-16">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3D8C5] pb-5 dark:border-[#2C1E23]">
            {/* Sliding Active Pill */}
            <div
              role="tablist"
              aria-label={t("विभाग निवडा", "श्रेणी चुनें", "Filter updates")}
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#E2D6C1] bg-[#FFFCF6] p-1 dark:border-[#332228] dark:bg-[#1A1215]"
            >
              {tabs.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      hapticSelect();
                      setActiveFilter(tab.id);
                    }}
                    className={`relative cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? "text-[#FAF2E8] dark:text-[#1C1216]"
                        : "text-[#5C4E42] hover:text-[#1E1915] dark:text-[#C4B4A6] dark:hover:text-[#FAF2E8]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="news-filter-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#800020] dark:bg-[#E5B869]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#800020] hover:underline dark:text-[#E5B869] sm:text-sm"
            >
              <span>{t("आगामी कार्यक्रम पहा", "आगामी कार्यक्रम देखें", "View Upcoming Events")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Dispatch Rows */}
          {loading ? (
            <div className="divide-y divide-[#E7DAC3] dark:divide-[#2C1E23]">
              {[0, 1, 2].map((n) => (
                <div key={n} className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12">
                  <div className="h-4 w-28 animate-pulse rounded bg-[#ECE3D4] dark:bg-[#24161B] md:col-span-3" />
                  <div className="space-y-2.5 md:col-span-9">
                    <div className="h-6 w-2/3 animate-pulse rounded bg-[#ECE3D4] dark:bg-[#24161B]" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#F3ECE0] dark:bg-[#1E1418]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className={`${headingFont} text-xl text-[#1E1915] dark:text-[#FAF2E8]`}>
                {t(
                  "या विभागात सध्या नवीन नोंद नाही.",
                  "इस श्रेणी में अभी कोई नई सूचना नहीं है।",
                  "No updates in this category yet."
                )}
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className="mt-4 cursor-pointer rounded-full bg-[#800020] px-5 py-2 text-xs font-bold text-white hover:bg-[#66001A]"
              >
                {t("सर्व नोंदी पहा", "सभी देखें", "Show All Updates")}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E3D8C5] dark:divide-[#2C1E23]">
              {filtered.map((item) => {
                const isOpen = expandedId === item.id;
                const longText = item.body.length > 260;

                return (
                  <article
                    key={item.id}
                    className="group grid grid-cols-1 gap-4 py-8 transition-colors md:grid-cols-12 md:gap-8"
                  >
                    {/* Left Meta Column */}
                    <div className="flex flex-wrap items-center gap-2 md:col-span-3 md:flex-col md:items-start md:gap-1.5 md:pt-1">
                      <span className="text-xs font-semibold tabular-nums text-[#6B5D51] dark:text-[#B8A699]">
                        {item.dateLabel}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.isPinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#800020] px-2.5 py-0.5 text-[10.5px] font-bold text-white dark:bg-[#E5B869] dark:text-[#1C1216]">
                            <Pin className="h-2.5 w-2.5" />
                            <span>{t("महत्त्वाचे", "प्रमुख", "Pinned")}</span>
                          </span>
                        )}
                        <span className="rounded-full border border-[#DFD2BC] bg-[#FFFCF6] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#E5B869]">
                          {item.categoryLabel[language]}
                        </span>
                      </div>
                    </div>

                    {/* Right Content Column */}
                    <div className="md:col-span-9">
                      <h2
                        className={`${headingFont} text-xl font-bold leading-[1.34] text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-2xl`}
                      >
                        {item.slug ? (
                          <Link href={`/stories/${item.slug}`} onClick={() => hapticTap()}>
                            {item.title}
                          </Link>
                        ) : (
                          item.title
                        )}
                      </h2>

                      <AnimatePresence initial={false}>
                        <motion.p
                          key={isOpen ? "open" : "closed"}
                          initial={{ opacity: 0.75 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          className={`mt-2.5 max-w-3xl text-[15px] leading-[1.82] text-[#4A4139] dark:text-[#D5C2B4] sm:text-[16px] ${
                            !isOpen && longText ? "line-clamp-3" : ""
                          }`}
                        >
                          {item.body}
                        </motion.p>
                      </AnimatePresence>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        {item.slug && (
                          <Link
                            href={`/stories/${item.slug}`}
                            onClick={() => hapticTap()}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#800020] hover:underline dark:text-[#E5B869] sm:text-sm"
                          >
                            <span>{t("संपूर्ण लेख वाचा", "पूरा लेख पढ़ें", "Read Full Article")}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {longText && (
                          <button
                            type="button"
                            onClick={() => {
                              hapticSelect();
                              setExpandedId(isOpen ? null : item.id);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#6B5D51] hover:text-[#1E1915] dark:text-[#B8A699] dark:hover:text-[#FAF2E8]"
                          >
                            <span>
                              {isOpen
                                ? t("कमी दाखवा", "कम दिखाएँ", "Show less")
                                : t("संपूर्ण मजकूर वाचा", "पूरा संदेश पढ़ें", "Expand notice")}
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform ${
                                isOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
