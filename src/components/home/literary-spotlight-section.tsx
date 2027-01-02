"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  Search,
  Star,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { authorEnFor, categoryEnFor, titleEnFor } from "@/lib/book-titles";
import { devaNormalize } from "@/lib/transliterate";
import { Framer3DBook } from "@/components/ui/framer-3d-book";
import { hapticSelect } from "@/lib/haptics";

interface SpotlightBook {
  id: string;
  titleEn: string;
  titleMr: string;
  titleHi: string;
  authorEn: string;
  authorMr: string;
  authorHi: string;
  summaryEn: string;
  summaryMr: string;
  summaryHi: string;
  coverImage: string;
  rating: number;
  year?: string;
  category: string;
  categoryEn: string;
  isbn?: string;
  callNumber?: string;
}

const POPULAR_TITLE_ORDER = [
  "मृत्युंजय",
  "श्यामची आई",
  "ययाति",
  "छावा",
  "श्रीमान योगी",
  "स्वामी",
  "पानिपत",
  "बटाट्याची चाळ",
  "व्यक्ती आणि वल्ली",
  "नटसम्राट",
  "कोसला",
  "फकिरा",
  "विशाखा",
  "बलुतं",
  "उचल्या",
  "झाडाझडती",
];

function popularityRank(title: string): number {
  const idx = POPULAR_TITLE_ORDER.findIndex((t) => title.includes(t));
  return idx === -1 ? POPULAR_TITLE_ORDER.length : idx;
}

function yearNumber(year?: string): number {
  if (!year) return 0;
  const n = parseInt(toAsciiDigits(year).replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function toAsciiDigits(value: string): string {
  return value.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)));
}

function toDevanagariDigits(value: string | number): string {
  return toAsciiDigits(String(value)).replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)]);
}

const TITLE_HI: Record<string, string> = {
  "मृत्युंजय": "मृत्युंजय",
  "श्यामची आई": "श्याम की माँ",
  "ययाति": "ययाति",
  "छावा": "छावा",
  "श्रीमान योगी": "श्रीमान योगी",
  "स्वामी": "स्वामी",
  "पानिपत": "पानीपत",
  "बटाट्याची चाळ": "बटाट्याची चाल",
  "व्यक्ती आणि वल्ली": "व्यक्ति और वल्ली",
  "नटसम्राट": "नटसम्राट",
  "कोसला": "कोसला",
  "फकिरा": "फकीरा",
  "विशाखा": "विशाखा",
  "बलुतं": "बलुत",
  "उचल्या": "उचल्या",
  "झाडाझडती": "झाडाझडती",
  "विवेकसिंधु": "विवेकसिंधु",
  "गीतार्णव व पसोडी": "गीतार्णव और पसोडी",
  "अंबाजोगाई दर्शन व सांस्कृतिक वारसा": "अंबाजोगाई दर्शन एवं सांस्कृतिक विरासत",
  "मराठवाडा मुक्ती संग्राम इतिहास": "मराठवाड़ा मुक्ति संग्राम इतिहास",
  "आधुनिक भारताचा इतिहास": "आधुनिक भारत का इतिहास",
  "महाराष्ट्राचा समग्र भूगोल": "महाराष्ट्र का समग्र भूगोल",
  "भारतीय राज्यघटना व राजकारण": "भारतीय संविधान एवं राजव्यवस्था",
  "गोदान": "गोदान",
  "गबन": "गबन",
  "मेघदूतम्": "मेघदूतम्",
  "अभिज्ञानशाकुन्तलम्": "अभिज्ञानशाकुन्तलम्",
};

const AUTHOR_HI: Record<string, string> = {
  "रणजित देसाई": "रणजीत देसाई",
  "साने गुरुजी (पांडुरंग सदाशिव साने)": "साने गुरुजी (पांडुरंग सदाशिव साने)",
  "बिपीन चंद्र व ग्रोव्हर": "बिपिन चंद्र एवं ग्रोवर",
  "अण्णाभाऊ साठे": "अण्णा भाऊ साठे",
};

const INITIAL_RECOMMENDED: SpotlightBook[] = [
  {
    id: "477c07cc-22da-42ff-9bc7-bf76b73c5aa2",
    titleEn: "Mrityunjaya",
    titleMr: "मृत्युंजय",
    titleHi: "मृत्युंजय",
    authorEn: "Shivaji Sawant",
    authorMr: "शिवाजी सावंत",
    authorHi: "शिवाजी सावंत",
    summaryEn:
      "A timeless Marathi epic retelling the Mahabharata through Karna's courage, inner conflict, and unmatched generosity.",
    summaryMr:
      "महाभारतातील दानवीर कर्णाच्या अंतर्मनाचा, शौर्याचा आणि अद्वितीय दातृत्वाचा कालजयी आविष्कार करणारी महाकादंबरी.",
    summaryHi:
      "महाभारत के दानवीर कर्ण के संघर्ष, शौर्य और अद्वितीय त्याग की कालजयी गाथा।",
    coverImage: "/images/covers/mrityunjay.jpg",
    rating: 4.9,
    year: "1967",
    category: "पौराणिक व ऐतिहासिक",
    categoryEn: "Mythological & Historical",
  },
  {
    id: "176925ea-825a-47c6-8802-d7877d2f38f1",
    titleEn: "Shyamchi Aai",
    titleMr: "श्यामची आई",
    titleHi: "श्याम की माँ",
    authorEn: "Sane Guruji",
    authorMr: "साने गुरुजी",
    authorHi: "साने गुरुजी",
    summaryEn:
      "A deeply moving memoir of maternal love, quiet sacrifice, and the moral values that shaped generations of readers.",
    summaryMr:
      "मातृप्रेमाचे अजरामर स्तोत्र आणि भारतीय संस्कारांची पायाभरणी करणारी पिढ्यान्पिढ्या जपलेली कलाकृती.",
    summaryHi:
      "मातृप्रेम, त्याग और मानवीय संस्कारों की अमर कथा जिसने पीढ़ियों को प्रेरित किया।",
    coverImage: "/images/covers/shyamchi-aai.jpg",
    rating: 4.9,
    year: "1935",
    category: "अभिजात कादंबरी",
    categoryEn: "Classic Novels",
  },
  {
    id: "53a58a09-8ff4-4dd7-a3c6-7924585ae10d",
    titleEn: "Yayati",
    titleMr: "ययाति",
    titleHi: "ययाति",
    authorEn: "V. S. Khandekar",
    authorMr: "वि. स. खांडेकर",
    authorHi: "वि. स. खांडेकर",
    summaryEn:
      "Marathi literature's first Jnanpith Award winner, exploring the eternal tension between desire, pride, and renunciation.",
    summaryMr:
      "मराठीतील पहिल्या ज्ञानपीठ पुरस्काराने सन्मानित, भोग आणि त्याग यातील सनातन संघर्षाचे तत्त्वचिंतन.",
    summaryHi:
      "मराठी का प्रथम ज्ञानपीठ पुरस्कार प्राप्त उपन्यास, जो इच्छा और त्याग के सनातन द्वन्द्व को दर्शाता है।",
    coverImage: "/images/covers/yayati.jpg",
    rating: 4.8,
    year: "1959",
    category: "ज्ञानपीठ सन्मानित साहित्य",
    categoryEn: "Jnanpith Honoured Works",
  },
  {
    id: "8608d1ba-f1e3-4a9b-913b-9996d2efb18a",
    titleEn: "Batatyachi Chaal",
    titleMr: "बटाट्याची चाळ",
    titleHi: "बटाट्याची चाल",
    authorEn: "P. L. Deshpande",
    authorMr: "पु. ल. देशपांडे",
    authorHi: "पु. ल. देशपांडे",
    summaryEn:
      "Warm, razor-sharp humor capturing the quirks, warmth, and everyday drama of Mumbai chawl life by Maharashtra's beloved writer.",
    summaryMr:
      "महाराष्ट्राचे लाडके व्यक्तिमत्त्व पु. ल. देशपांडे यांनी रेखाटलेले मुंबईतील चाळजीवनाचे अजरामर विनोदी चित्रण.",
    summaryHi:
      "पु. ल. देशपांडे की कालजयी हास्य रचना, जो मुंबई के चाल जीवन की आत्मीयता और हास्य को जीवंत करती है।",
    coverImage: "/images/covers/batatyachi-chal.jpg",
    rating: 4.9,
    year: "1958",
    category: "विनोदी साहित्य",
    categoryEn: "Humour & Satire",
  },
  {
    id: "b3b78a47-65f8-4c6c-8643-9ae6d4d76b13",
    titleEn: "Shriman Yogi",
    titleMr: "श्रीमान योगी",
    titleHi: "श्रीमान योगी",
    authorEn: "Ranjit Desai",
    authorMr: "रणजित देसाई",
    authorHi: "रणजीत देसाई",
    summaryEn:
      "A monumental historical novel chronicling the vision, discipline, and extraordinary life of Chhatrapati Shivaji Maharaj.",
    summaryMr:
      "छत्रपती शिवाजी महाराज यांच्या संपूर्ण जीवनाचा, स्वराज्यनिष्ठेचा आणि नेतृत्वाचा भव्य ऐतिहासिक पट.",
    summaryHi:
      "छत्रपति शिवाजी महाराज के जीवन, स्वराज्य दृष्टि और नेतृत्व पर आधारित भव्य ऐतिहासिक उपन्यास।",
    coverImage: "/images/covers/shriman-yogi.jpg",
    rating: 4.9,
    year: "1968",
    category: "ऐतिहासिक कादंबरी",
    categoryEn: "Historical Novels",
  },
  {
    id: "bbe288f7-32b4-4adf-8332-c576eaa7ee8b",
    titleEn: "Natsamrat",
    titleMr: "नटसम्राट",
    titleHi: "नटसम्राट",
    authorEn: "Kusumagraj",
    authorMr: "वि. वा. शिरवाडकर (कुसुमाग्रज)",
    authorHi: "वि. वा. शिरवाडकर (कुसुमाग्रज)",
    summaryEn:
      "The crowning tragedy of Marathi theatre, tracing an aging stage legend through fame, family betrayal, and dignity.",
    summaryMr:
      "मराठी रंगभूमीवरील सर्वोच्च शोकांतिका — नटसम्राट आप्पासाहेब बेलवलकरांच्या जीवनाची हृदयस्पर्शी महागाथा.",
    summaryHi:
      "मराठी रंगमंच की सर्वोच्च त्रासदी, जो एक महान अभिनेता के जीवन संघर्ष और स्वाभिमान की कथा कहती है।",
    coverImage: "/images/covers/natsamrat.jpg",
    rating: 4.9,
    year: "1971",
    category: "नाटक व काव्य",
    categoryEn: "Drama & Poetry",
  },
];

const CURATED_BY_ID = new Map(INITIAL_RECOMMENDED.map((b) => [b.id, b]));
const CURATED_BY_TITLE = new Map(INITIAL_RECOMMENDED.map((b) => [b.titleMr, b]));

type ApiBookRow = {
  id?: string;
  title?: string;
  titleMarathi?: string;
  titleEn?: string;
  author?: string;
  authorMarathi?: string;
  authorEn?: string;
  description?: string;
  descriptionMarathi?: string;
  coverImage?: string;
  category?: string;
  categoryEn?: string;
  rating?: number;
  year?: string | number;
  isbn?: string;
};

type FilterId = "all" | "classics" | "history" | "study";

const FILTER_DEFS: {
  id: FilterId;
  label: [string, string, string];
  catalogueCategory: string;
  match: (book: SpotlightBook) => boolean;
}[] = [
  {
    id: "all",
    label: ["सर्व", "सभी", "All"],
    catalogueCategory: "",
    match: () => true,
  },
  {
    id: "classics",
    label: ["अभिजात", "क्लासिक", "Classics"],
    catalogueCategory: "कादंबरी",
    match: (b) =>
      /कादंबरी|ज्ञानपीठ|आधुनिक मराठी|नाटक|विनोदी|आत्मचरित्र|संतसाहित्य/.test(b.category) &&
      !/ऐतिहासिक|स्पर्धा परीक्षा/.test(b.category),
  },
  {
    id: "history",
    label: ["ऐतिहासिक", "ऐतिहासिक", "Historical"],
    catalogueCategory: "ऐतिहासिक",
    match: (b) => /ऐतिहासिक|इतिहास|पौराणिक/.test(b.category),
  },
  {
    id: "study",
    label: ["स्पर्धा परीक्षा", "प्रतियोगी परीक्षा", "Study & Exams"],
    catalogueCategory: "स्पर्धा परीक्षा",
    match: (b) => /स्पर्धा परीक्षा|करिअर|भूगोल|राज्यघटना/.test(`${b.category} ${b.titleMr}`),
  },
];

function isUsableCover(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/api/covers/")) return false;
  return (
    trimmed.startsWith("/images/covers/") ||
    trimmed.startsWith("/images/real/") ||
    trimmed.startsWith("https://")
  );
}

function mapApiRowToSpotlight(row: ApiBookRow, idx: number): SpotlightBook {
  const rawTitleMr = (row.titleMarathi || row.title || "").trim();
  const curated =
    (row.id ? CURATED_BY_ID.get(row.id) : undefined) ||
    CURATED_BY_TITLE.get(rawTitleMr);
  const rawAuthorMr = (row.authorMarathi || row.author || "").trim();
  const titleEn = (
    row.titleEn ||
    titleEnFor(rawTitleMr) ||
    curated?.titleEn ||
    rawTitleMr
  ).trim();
  const authorEn = (
    row.authorEn ||
    authorEnFor(rawAuthorMr) ||
    curated?.authorEn ||
    rawAuthorMr
  ).trim();
  const category = (row.category || curated?.category || "ग्रंथ संग्रह").trim();
  const categoryEn = (
    row.categoryEn ||
    categoryEnFor(category) ||
    curated?.categoryEn ||
    "Library Collection"
  ).trim();
  const liveRating = Number(row.rating);
  const yearRaw = row.year && String(row.year) !== "—" ? toAsciiDigits(String(row.year)) : curated?.year;

  const hasDevaDesc = /[\u0900-\u097F]/.test(row.description || "");
  const fallbackSummaryEn = `${titleEn} by ${authorEn} — ${categoryEn} collection at Sahitya Niketan Library.`;
  const fallbackSummaryMr = `${rawTitleMr} — लेखक: ${rawAuthorMr} (${category}). साहित्य निकेतन ग्रंथालयातील निवडक संग्रह.`;
  const fallbackSummaryHi = `${TITLE_HI[rawTitleMr] || rawTitleMr} — लेखक: ${AUTHOR_HI[rawAuthorMr] || rawAuthorMr}. साहित्य निकेतन पुस्तकालय का चयनित संग्रह।`;

  return {
    id: row.id || curated?.id || `book-${idx}`,
    titleEn,
    titleMr: rawTitleMr || curated?.titleMr || titleEn,
    titleHi: curated?.titleHi || TITLE_HI[rawTitleMr] || rawTitleMr || titleEn,
    authorEn,
    authorMr: rawAuthorMr || curated?.authorMr || authorEn,
    authorHi: curated?.authorHi || AUTHOR_HI[rawAuthorMr] || rawAuthorMr || authorEn,
    summaryEn:
      curated?.summaryEn ||
      (row.description && !hasDevaDesc ? row.description : fallbackSummaryEn),
    summaryMr:
      curated?.summaryMr || row.descriptionMarathi || row.description || fallbackSummaryMr,
    summaryHi: curated?.summaryHi || fallbackSummaryHi,
    coverImage: isUsableCover(row.coverImage)
      ? row.coverImage!
      : curated?.coverImage || "",
    rating:
      Number.isFinite(liveRating) && liveRating > 0
        ? Number(liveRating.toFixed(1))
        : curated?.rating || 0,
    year: yearRaw,
    category,
    categoryEn,
    isbn: row.isbn,
    callNumber: row.isbn || "891.463",
  };
}

function matchesQuery(book: SpotlightBook, rawQuery: string): boolean {
  const q = rawQuery.trim();
  if (!q) return true;
  const qLower = q.toLowerCase();
  const qDeva = devaNormalize(q);

  const latinHay = `${book.titleEn} ${book.authorEn} ${book.categoryEn} ${book.year || ""} ${book.isbn || ""}`.toLowerCase();
  if (latinHay.includes(qLower)) return true;

  const devaHay = devaNormalize(
    `${book.titleMr} ${book.titleHi} ${book.authorMr} ${book.authorHi} ${book.category}`
  );
  return devaHay.includes(qDeva);
}

function StarRow({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={
            i <= full
              ? "h-3.5 w-3.5 fill-[#D99B26] text-[#D99B26]"
              : "h-3.5 w-3.5 fill-[#E5DDD0] text-[#E5DDD0] dark:fill-[#3A2A2F] dark:text-[#3A2A2F]"
          }
        />
      ))}
    </div>
  );
}

export function LiterarySpotlightSection() {
  const { language } = useLanguage();
  const router = useRouter();
  const bannerRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: bannerScroll } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });
  const portraitY = useTransform(bannerScroll, [0, 1], [-18, 28]);
  const portraitScale = useTransform(bannerScroll, [0, 0.5, 1], [1.0, 1.03, 1.06]);

  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterId>("all");
  const [shelfTab, setShelfTab] = useState<"popular" | "new" | "rare">("popular");
  const [viewMode, setViewMode] = useState<"3d" | "cards">("3d");
  const [allBooks, setAllBooks] = useState<SpotlightBook[]>(INITIAL_RECOMMENDED);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  // Load the full catalogue once so both live search dropdown & filter pills work instantly.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/books?limit=50")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data?.books) || data.books.length === 0) return;
        const rows = (data.books as ApiBookRow[]).map(mapApiRowToSpotlight);
        setAllBooks(rows);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Close dropdown on click outside.
  useEffect(() => {
    if (!isDropdownOpen) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (target && searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setIsDropdownOpen(false);
        setHighlightedIdx(-1);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [isDropdownOpen]);

  const isEn = language === "en";
  const isHi = language === "hi";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);
  const activeDef = FILTER_DEFS.find((d) => d.id === activeFilter) || FILTER_DEFS[0];

  const formatScore = (score: number) =>
    isEn ? score.toFixed(1) : toDevanagariDigits(score.toFixed(1));
  const formatYear = (year?: string) => {
    if (!year) return "";
    return isEn ? toAsciiDigits(year) : toDevanagariDigits(year);
  };

  // Live-filtered Recommended Works rail based on the active pill.
  const recommendedBooks = useMemo(() => {
    if (activeFilter === "all") {
      // Keep the 6 curated Must-Read classics in priority order, enriched with live API data.
      return INITIAL_RECOMMENDED.map(
        (curated) =>
          allBooks.find((b) => b.id === curated.id || b.titleMr === curated.titleMr) ||
          curated
      );
    }

    const matching = allBooks.filter(activeDef.match);
    // Prioritize books with real covers and higher ratings.
    return [...matching]
      .sort((a, b) => {
        const coverDiff = Number(Boolean(b.coverImage)) - Number(Boolean(a.coverImage));
        if (coverDiff !== 0) return coverDiff;
        return (b.rating || 0) - (a.rating || 0);
      })
      .slice(0, 8);
  }, [activeDef, activeFilter, allBooks]);

  const shelfBooks = useMemo(() => {
    const scoped = allBooks.filter(activeDef.match);
    const sorted = [...scoped];

    if (shelfTab === "new") {
      sorted.sort((a, b) => yearNumber(b.year) - yearNumber(a.year));
    } else if (shelfTab === "rare") {
      sorted.sort((a, b) => (yearNumber(a.year) || 9999) - (yearNumber(b.year) || 9999));
    } else {
      sorted.sort((a, b) => {
        const coverDiff = Number(Boolean(b.coverImage)) - Number(Boolean(a.coverImage));
        if (coverDiff !== 0) return coverDiff;
        return popularityRank(a.titleMr) - popularityRank(b.titleMr);
      });
    }

    return sorted.slice(0, 8);
  }, [activeDef, allBooks, shelfTab]);

  const shelfTotalCount = useMemo(
    () => allBooks.filter(activeDef.match).length,
    [activeDef, allBooks]
  );

  const shelfTabs: { id: "popular" | "new" | "rare"; label: string }[] = [
    { id: "popular", label: t("लोकप्रिय", "लोकप्रिय", "Popular") },
    { id: "new", label: t("नवीन", "नई", "New") },
    { id: "rare", label: t("दुर्मीळ", "दुर्लभ", "Rare") },
  ];

  // Live autocomplete search results under the search bar.
  const searchResults = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const scoped = allBooks.filter(
      (b) => activeDef.match(b) && matchesQuery(b, trimmed)
    );
    scoped.sort((a, b) => {
      const coverDiff = Number(Boolean(b.coverImage)) - Number(Boolean(a.coverImage));
      if (coverDiff !== 0) return coverDiff;
      return (b.rating || 0) - (a.rating || 0);
    });
    return scoped.slice(0, 6);
  }, [activeDef, allBooks, query]);

  const anyShelfMatches = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed || activeFilter === "all" || searchResults.length > 0) return 0;
    return allBooks.filter((b) => matchesQuery(b, trimmed)).length;
  }, [activeFilter, allBooks, query, searchResults.length]);

  const catalogueHref = useMemo(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (activeDef.catalogueCategory) params.set("category", activeDef.catalogueCategory);
    const qs = params.toString();
    return qs ? `/catalogue?${qs}` : "/catalogue";
  }, [activeDef.catalogueCategory, query]);

  const handleSelectFilter = (id: FilterId) => {
    hapticSelect();
    setActiveFilter(id);
    setHighlightedIdx(-1);
    railRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (highlightedIdx >= 0 && searchResults[highlightedIdx]) {
      setIsDropdownOpen(false);
      router.push(`/catalogue/${searchResults[highlightedIdx].id}`);
      return;
    }
    setIsDropdownOpen(false);
    router.push(catalogueHref);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsDropdownOpen(false);
      setHighlightedIdx(-1);
      return;
    }
    if (!isDropdownOpen || searchResults.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % searchResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        prev <= 0 ? searchResults.length - 1 : prev - 1
      );
    }
  };

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 380, behavior: "smooth" });
  };

  const showDropdown = isDropdownOpen && query.trim().length > 0;
  const viewAllHref = activeDef.catalogueCategory
    ? `/catalogue?category=${encodeURIComponent(activeDef.catalogueCategory)}`
    : "/catalogue";

  return (
    <section
      aria-label={t(
        "साहित्य शोध व निवडक ग्रंथ",
        "साहित्य खोज एवं अनुशंसित पुस्तकें",
        "Literary search and recommended works"
      )}
      className="bg-[#FAF8F5] dark:bg-[#120B0D] font-marathi-body transition-colors"
    >
      {/* ── Atmospheric Marathi Author Banner with Floating Search ── */}
      <div ref={bannerRef} className="relative border-b border-[#E5B869]/25 bg-[#2A1519]">
        {/* Clipped background layers (so the search dropdown can float outside cleanly) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 65% 85% at 78% 45%, rgba(164, 128, 86, 0.24) 0%, rgba(92, 46, 52, 0.42) 45%, rgba(36, 16, 20, 0.96) 100%), radial-gradient(ellipse 55% 65% at 22% 72%, rgba(112, 82, 84, 0.34) 0%, rgba(42, 21, 25, 0) 70%), linear-gradient(125deg, #2B1A1E 0%, #463135 42%, #31191D 76%, #1E0D10 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(255,248,236,0.6) 0px, rgba(255,248,236,0.6) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(255,248,236,0.4) 0px, rgba(255,248,236,0.4) 1px, transparent 1px, transparent 5px)",
            }}
          />

          {/* Real Marathi author portrait (P. L. Deshpande) with subtle GPU scroll parallax */}
          <div className="absolute inset-y-0 right-0 flex w-full items-end justify-end sm:w-[62%] md:w-[50%] lg:w-[46%]">
            <motion.div
              className="relative h-[88%] w-[260px] opacity-40 will-change-transform sm:h-[96%] sm:w-[340px] sm:opacity-90 lg:w-[390px]"
              style={{
                y: portraitY,
                scale: portraitScale,
                WebkitMaskImage:
                  "radial-gradient(ellipse 76% 88% at 62% 48%, #000 42%, rgba(0,0,0,0.6) 66%, transparent 98%)",
                maskImage:
                  "radial-gradient(ellipse 76% 88% at 62% 48%, #000 42%, rgba(0,0,0,0.6) 66%, transparent 98%)",
              }}
            >
              <Image
                src="/images/authors/p-l-deshpande.webp"
                alt={t(
                  "पु. ल. देशपांडे यांचे साहित्यिक व्यक्तिचित्र",
                  "पु. ल. देशपांडे का साहित्यिक चित्र",
                  "Portrait of Marathi author P. L. Deshpande"
                )}
                fill
                sizes="(max-width: 640px) 260px, 390px"
                className="object-cover object-top sepia-[0.35] contrast-[1.06] brightness-[0.92] saturate-[0.75]"
                priority={false}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-l from-[#3A171C]/20 via-[#7A543B]/20 to-[#2A1519]/90 mix-blend-multiply"
              />
            </motion.div>
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#240F13]/85 via-[#2E161B]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1C0A0E]/70 to-transparent"
          />
        </div>

        <div className="section relative z-20 py-14 sm:py-20 lg:py-24">
          <div className="max-w-xl" ref={searchBoxRef}>
            {/* Compact Filter Pills with gliding shared-layout capsule */}
            <div
              className="mb-3.5 flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label={t("श्रेणी निवडा", "श्रेणी चुनें", "Filter collection")}
            >
              {FILTER_DEFS.map((pill) => {
                const active = activeFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectFilter(pill.id)}
                    className={
                      active
                        ? "relative cursor-pointer rounded-full px-3.5 py-1 text-[11px] font-bold text-[#3A0A12] transition-colors sm:text-xs"
                        : "relative cursor-pointer rounded-full border border-[#FAF6EE]/35 bg-[#1F0B10]/55 px-3.5 py-1 text-[11px] font-semibold text-[#FAF6EE]/95 backdrop-blur-sm transition-colors hover:border-[#E5B869]/70 hover:bg-[#3A0A12]/70 sm:text-xs"
                    }
                  >
                    {active && (
                      <motion.span
                        layoutId="spotlight-filter-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#FAF6EE] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">
                      {t(pill.label[0], pill.label[1], pill.label[2])}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Floating Search Bar + Live Dropdown */}
            <div className="relative">
              <form onSubmit={handleSubmit} className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5A4D]"
                />
                <input
                  type="search"
                  value={query}
                  onFocus={() => setIsDropdownOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setIsDropdownOpen(true);
                    setHighlightedIdx(-1);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={t(
                    "ग्रंथ, लेखक किंवा विषय शोधा...",
                    "पुस्तक, लेखक या विषय खोजें...",
                    "Search books, authors, or subjects..."
                  )}
                  aria-label={t(
                    "ग्रंथसूचीत शोधा",
                    "सूची में खोजें",
                    "Search the library catalogue"
                  )}
                  aria-autocomplete="list"
                  aria-expanded={showDropdown}
                  aria-controls="spotlight-search-results"
                  className="h-12 w-full rounded-xl border border-white/60 bg-[#FFFCF6] pl-11 pr-28 text-sm font-medium text-[#1E1915] shadow-[0_14px_34px_-12px_rgba(12,4,6,0.55)] placeholder:text-[#8A7968] focus:border-[#E5B869] focus:outline-none focus:ring-2 focus:ring-[#E5B869]/50"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setHighlightedIdx(-1);
                    }}
                    aria-label={t("शोध साफ करा", "खोज हटाएँ", "Clear search")}
                    className="absolute right-[82px] top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#7D6C5E] transition-colors hover:bg-[#EFE7D8] hover:text-[#1E1915]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg bg-[#800020] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#66001A]"
                >
                  {t("शोधा", "खोजें", "Search")}
                </button>
              </form>

              {/* Live Search Results Dropdown (smooth AnimatePresence reveal) */}
              <AnimatePresence>
              {showDropdown && (
                <motion.div
                  key="spotlight-dropdown"
                  id="spotlight-search-results"
                  role="listbox"
                  aria-label={t("शोध परिणाम", "खोज परिणाम", "Search results")}
                  initial={{ opacity: 0, y: 6, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.99 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FFFCF6] shadow-[0_22px_50px_-14px_rgba(20,6,10,0.45)] dark:border-[#3A2A2F] dark:bg-[#1C1216]"
                >
                  {searchResults.length > 0 ? (
                    <>
                      <ul className="divide-y divide-[#EFE7D9] dark:divide-[#2D1E23]">
                        {searchResults.map((book, index) => {
                          const title = t(book.titleMr, book.titleHi, book.titleEn);
                          const author = t(book.authorMr, book.authorHi, book.authorEn);
                          const isActive = index === highlightedIdx;
                          return (
                            <li key={book.id} role="option" aria-selected={isActive}>
                              <Link
                                href={`/catalogue/${book.id}`}
                                onClick={() => setIsDropdownOpen(false)}
                                onMouseEnter={() => setHighlightedIdx(index)}
                                className={
                                  isActive
                                    ? "flex items-center gap-3.5 bg-[#F4ECDE] px-3.5 py-2.5 transition-colors dark:bg-[#2A1B20]"
                                    : "flex items-center gap-3.5 px-3.5 py-2.5 transition-colors hover:bg-[#F7F1E5] dark:hover:bg-[#25171C]"
                                }
                              >
                                <div className="relative h-12 w-8 shrink-0 overflow-hidden rounded-[4px] bg-[#EFE9DD] shadow-sm dark:bg-[#2A1C21]">
                                  {book.coverImage ? (
                                    <Image
                                      src={book.coverImage}
                                      alt={title}
                                      fill
                                      sizes="32px"
                                      className="object-cover object-top"
                                    />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-[#800020] text-[#E5B869]">
                                      <BookOpen className="h-3.5 w-3.5" />
                                    </div>
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div
                                    className={
                                      isEn
                                        ? "truncate font-serif text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]"
                                        : "truncate font-marathi-heading text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]"
                                    }
                                  >
                                    {title}
                                  </div>
                                  <div className="truncate text-xs text-[#6B5A4D] dark:text-[#C4B4A6]">
                                    {author}
                                  </div>
                                </div>

                                <div className="flex shrink-0 flex-col items-end gap-0.5 text-[11px]">
                                  {book.rating > 0 && (
                                    <span className="inline-flex items-center gap-0.5 font-bold tabular-nums text-[#3C2F24] dark:text-[#E5D7C8]">
                                      <Star className="h-3 w-3 fill-[#D99B26] text-[#D99B26]" />
                                      {formatScore(book.rating)}
                                    </span>
                                  )}
                                  {book.year && (
                                    <span className="tabular-nums text-[#8A7968] dark:text-[#A99888]">
                                      {formatYear(book.year)}
                                    </span>
                                  )}
                                </div>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>

                      <Link
                        href={catalogueHref}
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center justify-between border-t border-[#E5DDD0] bg-[#FAF4E8] px-4 py-2.5 text-xs font-bold text-[#800020] transition-colors hover:bg-[#F1E6D2] dark:border-[#3A2A2F] dark:bg-[#23161B] dark:text-[#E5B869] dark:hover:bg-[#2C1D22]"
                      >
                        <span>
                          {t(
                            "सर्व परिणाम ग्रंथसूचीत पहा",
                            "सभी परिणाम सूची में देखें",
                            "View all results in catalogue"
                          )}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  ) : (
                    <div className="px-4 py-5 text-center">
                      <p className="text-xs font-semibold text-[#4E3B2B] dark:text-[#E5D7C8]">
                        {t(
                          "या शोधासाठी ग्रंथ सापडला नाही.",
                          "इस खोज के लिए कोई पुस्तक नहीं मिली।",
                          "No matching books found."
                        )}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3">
                        {anyShelfMatches > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveFilter("all")}
                            className="cursor-pointer rounded-full bg-[#800020] px-3.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#66001A]"
                          >
                            {t(
                              `सर्व दालनांत पहा (${toDevanagariDigits(anyShelfMatches)})`,
                              `सभी श्रेणियों में देखें (${toDevanagariDigits(anyShelfMatches)})`,
                              `Search all shelves (${anyShelfMatches})`
                            )}
                          </button>
                        )}
                        <Link
                          href={catalogueHref}
                          onClick={() => setIsDropdownOpen(false)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#800020] hover:underline dark:text-[#E5B869]"
                        >
                          {t(
                            "संपूर्ण ग्रंथसूचीत शोधा",
                            "संपूर्ण सूची में खोजें",
                            "Search full catalogue"
                          )}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
              </AnimatePresence>
            </div>

            {/* Quiet Tagline */}
            <p className="mt-3.5 max-w-md text-xs leading-relaxed text-[#F5ECDD]/90 drop-shadow-sm sm:text-sm">
              {t(
                "३९,९५३ मुद्रित ग्रंथ, दुर्मीळ हस्तलिखिते आणि मराठी अभिजात साहित्य — वाचक, विद्यार्थी आणि अभ्यासकांसाठी.",
                "३९,९५३ मुद्रित पुस्तकें, दुर्लभ पांडुलिपियाँ और अभिजात साहित्य — पाठकों, विद्यार्थियों और शोधार्थियों के लिए।",
                "Books, archives, and Marathi heritage collections. Built for readers, students, and curious minds."
              )}
            </p>
          </div>

          {/* Quiet Portrait Credit */}
          <span className="pointer-events-none absolute bottom-3 right-4 hidden rounded-full bg-[#1C090D]/55 px-3 py-1 text-[11px] font-medium text-[#F5ECDD]/85 backdrop-blur-sm sm:inline-block">
            {t(
              "पु. ल. देशपांडे (१९१९–२०००)",
              "पु. ल. देशपांडे (१९१९–२०००)",
              "P. L. Deshpande (1919–2000)"
            )}
          </span>
        </div>
      </div>

      {/* ── Single Merged Books Section: One Toggle Switches Between 3D Shelves & Summary Cards ── */}
      <div className="border-b border-[#E5DDD0]/80 bg-[#F3ECE3]/70 py-12 dark:border-[#2C1E23] dark:bg-[#170F12] sm:py-16">
        <div className="section">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold text-[#800020] dark:text-[#E5B869] sm:text-[13px]">
                {activeFilter === "all"
                  ? t("ग्रंथालय दालन", "पुस्तकालय शेल्फ", "Curated Collection")
                  : t(activeDef.label[0], activeDef.label[1], activeDef.label[2])}
              </p>
              <h2
                className={
                  isEn
                    ? "mt-1 font-serif text-2xl font-bold tracking-tight text-[#1E1915] dark:text-[#FAF2E8] sm:text-3xl"
                    : "mt-1 font-marathi-heading text-2xl font-bold tracking-normal text-[#1E1915] dark:text-[#FAF2E8] sm:text-3xl"
                }
              >
                {viewMode === "3d"
                  ? t("ग्रंथालय दालन व निवडक साहित्यकृती", "पुस्तकालय शेल्फ एवं अनुशंसित पुस्तकें", "Browse the Shelves")
                  : t("निवडक साहित्यकृती", "अनुशंसित पुस्तकें", "Recommended Works")}
              </h2>
              <p className="mt-1 text-xs text-[#6B5A4D] dark:text-[#B8A699] sm:text-sm">
                {viewMode === "3d"
                  ? t(
                      "पुस्तकावर क्लिक किंवा हॉव्हर करा आणि आतील छापील पान पहा.",
                      "पुस्तक पर होवर या क्लिक करें और भीतर का मुद्रित पृष्ठ देखें।",
                      "Hover or tap any volume to peek inside its printed title page."
                    )
                  : t(
                      "संक्षिप्त सारांश आणि वाचक रेटिंगसह निवडक पुस्तके पहा.",
                      "संक्षिप्त सारांश और पाठक रेटिंग के साथ चुनिंदा पुस्तकें देखें।",
                      "Browse curated picks with synopses and reader ratings."
                    )}
              </p>
            </div>

            {/* Right Controls: Single View-Mode Switch + Context Controls */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              {/* Single Toggle Button: 3D Shelves <-> Summary Cards */}
              <div
                role="group"
                aria-label={t("दृश्य निवडा", "दृश्य चुनें", "Switch view")}
                className="inline-flex items-center rounded-full border border-[#DFD2BC] bg-[#FFFCF6] p-1 shadow-2xs dark:border-[#3A282E] dark:bg-[#1E1418]"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "3d"}
                  onClick={() => {
                    hapticSelect();
                    setViewMode("3d");
                  }}
                  className={
                    viewMode === "3d"
                      ? "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#800020] px-3.5 py-1.5 text-xs font-bold text-[#FFF9F0] transition-colors dark:bg-[#E5B869] dark:text-[#18080A]"
                      : "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#6B5A4D] transition-colors hover:text-[#1E1915] dark:text-[#B8A699] dark:hover:text-[#FAF2E8]"
                  }
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("३D ग्रंथ", "३D पुस्तकें", "3D Books")}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "cards"}
                  onClick={() => {
                    hapticSelect();
                    setViewMode("cards");
                  }}
                  className={
                    viewMode === "cards"
                      ? "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#800020] px-3.5 py-1.5 text-xs font-bold text-[#FFF9F0] transition-colors dark:bg-[#E5B869] dark:text-[#18080A]"
                      : "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#6B5A4D] transition-colors hover:text-[#1E1915] dark:text-[#B8A699] dark:hover:text-[#FAF2E8]"
                  }
                >
                  <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("सारांश कार्ड", "सारांश कार्ड", "Summary Cards")}</span>
                </button>
              </div>

              {viewMode === "3d" ? (
                <div
                  className="flex items-center gap-5 border-b border-[#DCD1C0] dark:border-[#332228]"
                  role="tablist"
                  aria-label={t("ग्रंथ क्रम", "पुस्तक क्रम", "Sort books")}
                >
                  {shelfTabs.map((tab) => {
                    const active = shelfTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          hapticSelect();
                          setShelfTab(tab.id);
                        }}
                        className={
                          active
                            ? "relative cursor-pointer pb-2 text-xs font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-sm"
                            : "relative cursor-pointer pb-2 text-xs font-semibold text-[#7A6858] transition-colors hover:text-[#1E1915] dark:text-[#A99888] dark:hover:text-[#FAF2E8] sm:text-sm"
                        }
                      >
                        {tab.label}
                        {active && (
                          <motion.span
                            layoutId="shelves-tab-underline"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-[#800020] dark:bg-[#E5B869]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="hidden items-center gap-2 sm:inline-flex">
                  <button
                    type="button"
                    onClick={() => scrollRail(-1)}
                    aria-label={t("मागे सरकवा", "पीछे जाएँ", "Scroll left")}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DFD2BC] bg-[#FFFCF6] text-[#1E1915] transition-colors hover:border-[#800020]/50 hover:text-[#800020] dark:border-[#3A2A2F] dark:bg-[#1E1418] dark:text-[#FAF2E8]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRail(1)}
                    aria-label={t("पुढे सरकवा", "आगे बढ़ें", "Scroll right")}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DFD2BC] bg-[#FFFCF6] text-[#1E1915] transition-colors hover:border-[#800020]/50 hover:text-[#800020] dark:border-[#3A2A2F] dark:bg-[#1E1418] dark:text-[#FAF2E8]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {viewMode === "cards" ? (
              <motion.div
                key={`cards-${activeFilter}`}
                ref={railRef}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 no-scrollbar sm:mx-0 sm:gap-5 sm:px-0"
              >
                {recommendedBooks.map((book) => {
                  const title = t(book.titleMr, book.titleHi, book.titleEn);
                  const author = t(book.authorMr, book.authorHi, book.authorEn);
                  const summary = t(book.summaryMr, book.summaryHi, book.summaryEn);
                  return (
                    <Link
                      key={book.id}
                      href={`/catalogue/${book.id}`}
                      className="group flex w-[310px] shrink-0 snap-start items-start gap-4 rounded-2xl border border-[#ECE4D8] bg-[#FFFCF6] p-4 shadow-[0_6px_24px_-16px_rgba(45,18,12,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C5A059]/70 hover:shadow-[0_14px_30px_-16px_rgba(45,18,12,0.35)] dark:border-[#332228] dark:bg-[#1C1216] sm:w-[368px] sm:gap-5 sm:p-5"
                    >
                      <div className="relative aspect-[2/3] w-[96px] shrink-0 overflow-hidden rounded-[6px] bg-[#EFE9DD] shadow-[2px_6px_16px_-4px_rgba(30,15,10,0.32)] dark:bg-[#2A1C21] sm:w-[108px]">
                        {book.coverImage ? (
                          <Image
                            src={book.coverImage}
                            alt={title}
                            fill
                            sizes="108px"
                            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#800020] to-[#3A0A12] p-2 text-center text-[#FAF2E8]">
                            <BookOpen className="h-5 w-5 text-[#E5B869]" />
                            <span className="line-clamp-3 text-[10px] font-bold leading-snug">
                              {title}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col pt-0.5">
                        <div className="flex items-center gap-1.5">
                          {book.rating > 0 ? (
                            <>
                              <StarRow rating={book.rating} />
                              <span className="text-xs font-bold tabular-nums text-[#3C2F24] dark:text-[#E5D7C8]">
                                {formatScore(book.rating)}
                              </span>
                            </>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#8A7968] dark:text-[#B8A699]">
                              {formatYear(book.year)}
                            </span>
                          )}
                        </div>

                        <h3
                          className={
                            isEn
                              ? "mt-2 line-clamp-1 font-serif text-base font-bold text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-lg"
                              : "mt-2 line-clamp-1 font-marathi-heading text-base font-bold text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-lg"
                          }
                        >
                          {title}
                        </h3>

                        <p className="line-clamp-1 text-xs font-semibold text-[#800020] dark:text-[#E5B869] sm:text-[13px]">
                          {author}
                        </p>

                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#5C4E42] dark:text-[#C4B4A6]">
                          {summary}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </motion.div>
            ) : shelfBooks.length > 0 ? (
              <motion.div
                key={`3d-${activeFilter}-${shelfTab}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
              >
                {shelfBooks.map((book) => {
                  const title = t(book.titleMr, book.titleHi, book.titleEn);
                  const author = t(book.authorMr, book.authorHi, book.authorEn);
                  const year = formatYear(book.year);
                  return (
                    <article
                      key={book.id}
                      className="group flex flex-col rounded-2xl border border-[#E7DEC9] bg-[#FFFCF6] p-3.5 shadow-[0_8px_24px_-18px_rgba(58,4,11,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C5A059]/75 hover:shadow-[0_16px_32px_-18px_rgba(58,4,11,0.38)] dark:border-[#332228] dark:bg-[#211519] sm:p-4"
                    >
                      <div className="flex items-start justify-between gap-2 pb-1">
                        <h3
                          className={
                            isEn
                              ? "min-w-0 line-clamp-1 font-serif text-sm font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-[15px]"
                              : "min-w-0 line-clamp-1 font-marathi-heading text-sm font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-base"
                          }
                        >
                          <Link href={`/catalogue/${book.id}`} className="hover:underline underline-offset-2">
                            {title}
                          </Link>
                        </h3>
                        {year && (
                          <span className="shrink-0 pt-0.5 text-[11px] font-semibold tabular-nums text-[#8A7968] dark:text-[#A99888]">
                            {year}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 items-center justify-center py-3 sm:py-4">
                        <Link
                          href={`/catalogue/${book.id}`}
                          aria-label={title}
                          className="bg-transparent focus:outline-none"
                        >
                          <Framer3DBook
                            title={title}
                            author={author}
                            coverImage={book.coverImage || undefined}
                            callNumber={book.callNumber || book.isbn}
                            category={book.category}
                            width={148}
                            height={216}
                            className="bg-transparent"
                          />
                        </Link>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1.5">
                        <span className="min-w-0 truncate text-[11px] font-medium text-[#6B5A4D] dark:text-[#B8A699]">
                          {t("लेखक: ", "लेखक: ", "By ")}{author}
                        </span>
                        <Link
                          href={`/catalogue/${book.id}`}
                          className="shrink-0 text-[11.5px] font-extrabold text-[#800020] underline-offset-4 hover:underline dark:text-[#E5B869] sm:text-xs"
                        >
                          {t("आता वाचा", "अभी पढ़ें", "Read Now")}
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#D6C9B5] bg-[#FFFCF6]/70 px-4 py-12 text-center dark:border-[#3A252C] dark:bg-[#211519]/70"
              >
                <p className="text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                  {t(
                    "या दालनात सध्या ग्रंथ उपलब्ध नाहीत.",
                    "इस श्रेणी में अभी पुस्तकें उपलब्ध नहीं हैं।",
                    "No books in this shelf yet."
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectFilter("all")}
                  className="cursor-pointer rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#66001A]"
                >
                  {t("सर्व ग्रंथ पहा", "सभी पुस्तकें देखें", "Show all books")}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD4C4] pt-5 text-xs font-medium text-[#6B5A4D] dark:border-[#332228] dark:text-[#B8A699]">
            <span>
              {isEn
                ? `${shelfTotalCount} titles available`
                : isHi
                  ? `${toDevanagariDigits(shelfTotalCount)} पुस्तकें उपलब्ध`
                  : `${toDevanagariDigits(shelfTotalCount)} ग्रंथ उपलब्ध`}
            </span>
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1.5 font-bold text-[#800020] underline-offset-4 hover:underline dark:text-[#E5B869]"
            >
              {t("संपूर्ण ग्रंथसूची पहा", "संपूर्ण सूची देखें", "View full catalogue")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
