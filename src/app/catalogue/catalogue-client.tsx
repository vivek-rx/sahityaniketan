"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Navbar, Footer, PageHeader } from "@/components/layout";
import {
  Search,
  Filter,
  BookOpen,
  Eye,
  Bookmark,
  Star,
  ExternalLink,
  Sparkles,
  BookPlus,
  LayoutList,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/language-context";
import { BookVolume } from "@/lib/book-api";
import { BookRequestModal } from "@/components/catalogue/book-request-modal";
import { AuthorsView } from "@/components/catalogue/authors-view";
import { Framer3DBook } from "@/components/ui/framer-3d-book";
import { BobbingDots } from "@/components/ui/bobbing-dots";
import { PhoneticInput } from "@/components/ui/phonetic-input";
import { devaNormalize } from "@/lib/transliterate";

function CatalogueContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("query") || searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "all";
  const { language } = useLanguage();
  const langIdx = language === "en" ? 2 : language === "hi" ? 1 : 0;

  // Raw language codes from the DB ("mr" | "hi" | "sa" | "en") must never
  // leak into the UI as-is — always render through this label map.
  const LANGUAGE_BADGE: Record<string, [string, string, string]> = {
    mr: ["मराठी", "मराठी", "Marathi"],
    hi: ["हिन्दी", "हिन्दी", "Hindi"],
    sa: ["संस्कृत", "संस्कृत", "Sanskrit"],
    en: ["इंग्रजी", "अंग्रेजी", "English"],
  };

  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [books, setBooks] = useState<BookVolume[]>([]);
  const [clientTextFilter, setClientTextFilter] = useState("");
  const [totalOnlineRecords, setTotalOnlineRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 12;

  // Live count of records actually in the online catalogue. Kept separate from
  // the filtered result set so the label never shrinks when a search is typed.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/books?limit=1")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setTotalOnlineRecords(
            typeof data.total === "number" ? data.total : data.count ?? 0
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Book Request Modal State
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    async function fetchBooks() {
      setIsLoading(true);
      try {
        const rawQ = debouncedQuery.trim();
        // Phonetic-typed queries can end in a trailing matra/virama that the
        // exact title doesn't contain — strip it for the server-side ilike.
        const searchTerm = rawQ
          ? rawQ.replace(/[\u093E-\u094C\u0962\u0963\u094D]+$/, "")
          : selectedCategory !== "all"
            ? selectedCategory
            : "";
        // The whole catalogue is small enough to load in one request (the API
        // caps at 100); client-side filters and pagination then see every book.
        const res = await fetch(`/api/books?q=${encodeURIComponent(searchTerm)}&limit=100`);
        let list: BookVolume[] = [];
        if (res.ok) {
          const data = await res.json();
          list = data.books || [];
        }
        // Fuzzy fallback: phonetic typing may spell the title differently
        // (स्वमि vs स्वामी). If the server found nothing, load everything and
        // let the normalized client-side filter do the matching.
        if (list.length === 0 && rawQ) {
          const res2 = await fetch("/api/books?limit=100");
          if (res2.ok) {
            const data2 = await res2.json();
            list = data2.books || [];
          }
          setClientTextFilter(rawQ);
        } else {
          setClientTextFilter("");
        }
        setBooks(list);
      } catch (err) {
        console.error("Failed to fetch books:", err);
        setBooks([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBooks();
  }, [debouncedQuery, selectedCategory]);

  const filteredItems = useMemo(() => {
    return books.filter((item) => {
      const matchesLang =
        selectedLanguage === "all" || item.language === selectedLanguage;

      const matchesCat =
        selectedCategory === "all" ||
        item.category === selectedCategory ||
        item.category.includes(selectedCategory);

      // Client-side fuzzy text match (used by the phonetic-typing fallback):
      // normalize Devanagari on both sides so "स्वमि" finds "स्वामी".
      const matchesText =
        !clientTextFilter ||
        [
          item.title,
          item.titleMarathi,
          item.titleEn,
          item.author,
          item.authorMarathi,
          item.authorEn,
          item.description,
          item.descriptionMarathi,
          item.category,
          item.callNumber,
          item.isbn,
        ]
          .filter(Boolean)
          .map((f) => devaNormalize(String(f)))
          .some((h) => h.includes(devaNormalize(clientTextFilter)));

      return matchesLang && matchesCat && matchesText;
    });
  }, [books, selectedLanguage, selectedCategory, clientTextFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, selectedCategory, selectedLanguage]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, currentPage]);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="bg-white dark:bg-[#1E1418] rounded-2xl border border-[#E5DDD0] dark:border-[#332228] p-5 shadow-2xs space-y-6 h-fit transition-colors">
          <div className="flex items-center justify-between border-b border-[#E5DDD0] dark:border-[#332228] pb-3">
            <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-[#FAF2E8] text-sm font-devanagari">
              <Filter className="h-4 w-4 text-[#800020] dark:text-[#E5B869]" />
              <span>{language === "mr" ? "ग्रंथ वर्गीकरण व गाळणी" : language === "hi" ? "ग्रन्थ वर्गीकरण व फिल्टर" : "Catalogue Filters"}</span>
            </div>
            {(selectedLanguage !== "all" || selectedCategory !== "all" || query) && (
              <button
                onClick={() => {
                  setSelectedLanguage("all");
                  setSelectedCategory("all");
                  setQuery("");
                }}
                className="text-[11px] text-[#800020] dark:text-[#E5B869] font-bold hover:underline cursor-pointer"
              >
                {language === "mr" ? "रीसेट" : language === "hi" ? "रीसेट" : "Reset"}
              </button>
            )}
          </div>

          {/* Library Membership & Circulation Guide */}
          <div className="bg-[#F3ECE3] dark:bg-[#180E11] p-3.5 rounded-xl border border-[#E5DDD0] dark:border-[#332228] space-y-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#800020] dark:text-[#E5B869]">
              <BookOpen className="h-4 w-4 text-[#800020] dark:text-[#E5B869]" />
              <span>{language === "mr" ? "ग्रंथ देवघेव व वाचन कक्ष नियम" : language === "hi" ? "पुस्तक परिचालन एवं वाचन कक्ष नियम" : "Circulation & Reading-Room Rules"}</span>
            </div>
            <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed font-devanagari">
              {language === "mr"
                ? "नोंदणीकृत सभासदांना १४ दिवसांच्या मुदतीसाठी दोन पुस्तके घरी नेण्यास मिळतील. संदर्भ ग्रंथ, नियतकालिके व दुर्मीळ हस्तलिखिते केवळ वाचन कक्षात उपलब्ध राहतील."
                : language === "hi"
                  ? "पंजीकृत सदस्यों को १४ दिनों की अवधि के लिए दो पुस्तक घर ले जाने मिलेंगे। संदर्भ ग्रंथ, पत्रिकाएँ और दुर्लभ हस्तलिखित केवल वाचन कक्ष में उपलब्ध रहेंगे।"
                  : "Registered members may borrow two books for a 14-day period. Reference books, periodicals and rare manuscripts remain available in the reading room only."}
            </p>
          </div>

          {/* Language Filter (Pill Chips) */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-extrabold text-stone-700 dark:text-[#FAF2E8] uppercase tracking-wider block font-marathi-heading">
                {language === "mr" ? "पुस्तकाची भाषा" : language === "hi" ? "पुस्तक की भाषा" : "Book Language"}
              </label>
              {selectedLanguage !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedLanguage("all")}
                  className="text-[11px] text-[#800020] dark:text-[#E5B869] font-semibold hover:underline cursor-pointer"
                >
                  {language === "en" ? "Clear" : "रीसेट"}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 font-marathi-body">
              {[
                { id: "all", label: language === "mr" ? "सर्व भाषा" : language === "hi" ? "सभी भाषाएं" : "All Languages" },
                { id: "mr", label: language === "en" ? "Marathi" : "मराठी" },
                { id: "hi", label: language === "en" ? "Hindi" : "हिन्दी" },
                { id: "sa", label: language === "en" ? "Sanskrit" : "संस्कृत" },
                { id: "en", label: language === "mr" ? "इंग्रजी" : language === "hi" ? "अंग्रेजी" : "English" },
              ].map((lang) => {
                const isSelected = selectedLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setSelectedLanguage(lang.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95",
                      isSelected
                        ? "bg-[#800020] text-white dark:bg-[#E5B869] dark:text-[#18080A] shadow-xs ring-2 ring-[#800020]/25 dark:ring-[#E5B869]/30"
                        : "bg-[#F3ECE3]/80 dark:bg-[#25181C] text-stone-700 dark:text-stone-300 hover:bg-[#E5DDD0] dark:hover:bg-[#332228] border border-[#E5DDD0] dark:border-[#332228]"
                    )}
                  >
                    <span>{lang.label}</span>
                    {isSelected && lang.id !== "all" && (
                      <span className="text-[10px] leading-none opacity-80 font-mono">✕</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter (Pill Chips) */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-extrabold text-stone-700 dark:text-[#FAF2E8] uppercase tracking-wider block font-marathi-heading">
                {language === "mr" ? "विषय दालन" : language === "hi" ? "विषय दीर्घा" : "Collection Category"}
              </label>
              {selectedCategory !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className="text-[11px] text-[#800020] dark:text-[#E5B869] font-semibold hover:underline cursor-pointer"
                >
                  {language === "en" ? "Clear" : "रीसेट"}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 font-marathi-body">
              {[
                { id: "all", label: language === "mr" ? "सर्व दालने" : language === "hi" ? "सभी संग्रह" : "All Collections" },
                { id: "बालसाहित्य", label: language === "mr" ? "बालमित्र व किशोर" : language === "hi" ? "बाल साहित्य" : "Children & Youth" },
                { id: "संतसाहित्य", label: language === "mr" ? "संतसाहित्य व मोडी" : language === "hi" ? "संत साहित्य" : "Saint & Modi" },
                { id: "ऐतिहासिक", label: language === "mr" ? "ऐतिहासिक कादंबरी" : language === "hi" ? "ऐतिहासिक उपन्यास" : "Historical Novels" },
                { id: "कादंबरी", label: language === "mr" ? "अभिजात कादंबरी" : language === "hi" ? "क्लासिक उपन्यास" : "Marathi Classics" },
                { id: "स्पर्धा परीक्षा", label: language === "mr" ? "स्पर्धा परीक्षा" : language === "hi" ? "प्रतियोगी परीक्षा" : "Competitive Exam" },
                { id: "नाटक", label: language === "mr" ? "नाटक व काव्य" : language === "hi" ? "नाटक व काव्य" : "Theatre & Poetry" },
                { id: "इतिहास", label: language === "mr" ? "इतिहास व शोध" : language === "hi" ? "इतिहास व शोध" : "History & Research" },
                { id: "विनोदी", label: language === "mr" ? "विनोदी साहित्य" : language === "hi" ? "हास्य व व्यंग्य" : "Humour & Satire" },
                { id: "आत्मचरित्र", label: language === "mr" ? "आत्मचरित्र" : language === "hi" ? "जीवनी व आत्मकथा" : "Biographies" },
                { id: "हिन्दी", label: language === "mr" ? "हिन्दी साहित्य" : language === "hi" ? "हिन्दी साहित्य" : "Hindi Classics" },
                { id: "संस्कृत", label: language === "mr" ? "संस्कृत ग्रन्थ" : language === "hi" ? "संस्कृत ग्रन्थ" : "Sanskrit Classics" },
              ].map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95",
                      isSelected
                        ? "bg-[#800020] text-white dark:bg-[#E5B869] dark:text-[#18080A] font-bold shadow-xs ring-2 ring-[#800020]/25 dark:ring-[#E5B869]/30"
                        : "bg-[#F3ECE3]/80 dark:bg-[#25181C] text-stone-700 dark:text-stone-300 hover:bg-[#E5DDD0] dark:hover:bg-[#332228] border border-[#E5DDD0] dark:border-[#332228]"
                    )}
                  >
                    <span>{cat.label}</span>
                    {isSelected && cat.id !== "all" && (
                      <span className="text-[10px] leading-none opacity-80 font-mono">✕</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>


        {/* Main Catalogue Grid */}
        <div className="lg:col-span-3 space-y-4">
          {/* Top Horizontal Quick-Filter Pill Bar (Shopping-Site Carousel) */}
          <div className="bg-white dark:bg-[#1E1418] p-2.5 sm:p-3 rounded-2xl border border-[#E5DDD0] dark:border-[#332228] shadow-2xs flex items-center gap-2 overflow-x-auto no-scrollbar transition-colors">
            <span className="text-[11px] font-bold text-stone-400 dark:text-stone-500 uppercase shrink-0 flex items-center gap-1 pl-1">
              <Filter className="h-3 w-3 text-[#800020] dark:text-[#E5B869]" />
              <span>{language === "en" ? "Filter:" : "दालन:"}</span>
            </span>
            <Link
              href="/catalogue/genres"
              className="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 active:scale-95 bg-[#800020] text-white dark:bg-[#E5B869] dark:text-[#18080A] shadow-xs hover:opacity-90 transition-opacity"
            >
              <BookOpen className="h-3 w-3" />
              <span>{language === "mr" ? "विषयानुसार ब्राउज़" : language === "hi" ? "विषय अनुसार ब्राउज़" : "Browse by Genre"}</span>
            </Link>
            <Link
              href="/catalogue?filter=authors"
              className="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 active:scale-95 bg-[#E5B869] text-[#3A0A10] shadow-xs hover:bg-[#D9A94F] transition-colors"
            >
              <Users className="h-3 w-3" />
              <span>{language === "mr" ? "लेखक" : language === "hi" ? "लेखक" : "Authors"}</span>
            </Link>
            {[
              { id: "all", label: language === "mr" ? "सर्व दालने" : language === "hi" ? "सभी संग्रह" : "All" },
              { id: "कादंबरी", label: language === "mr" ? "अभिजात कादंबरी" : language === "hi" ? "क्लासिक उपन्यास" : "Classics" },
              { id: "ऐतिहासिक", label: language === "mr" ? "ऐतिहासिक" : language === "hi" ? "ऐतिहासिक" : "Historical" },
              { id: "संतसाहित्य", label: language === "mr" ? "संतसाहित्य व मोडी" : language === "hi" ? "संत साहित्य" : "Saint & Modi" },
              { id: "स्पर्धा परीक्षा", label: language === "mr" ? "स्पर्धा परीक्षा" : language === "hi" ? "प्रतियोगी परीक्षा" : "Competitive" },
              { id: "बालसाहित्य", label: language === "mr" ? "बालसाहित्य" : language === "hi" ? "बाल साहित्य" : "Children" },
              { id: "इतिहास", label: language === "mr" ? "इतिहास व शोध" : language === "hi" ? "इतिहास" : "History" },
              { id: "नाटक", label: language === "mr" ? "नाटक व काव्य" : language === "hi" ? "काव्य" : "Poetry" },
              { id: "विनोदी", label: language === "mr" ? "विनोदी साहित्य" : language === "hi" ? "हास्य" : "Humour" },
              { id: "आत्मचरित्र", label: language === "mr" ? "आत्मचरित्र" : language === "hi" ? "जीवनी" : "Biographies" },
              { id: "संस्कृत", label: language === "mr" ? "संस्कृत" : language === "hi" ? "संस्कृत" : "Sanskrit" },
              { id: "हिन्दी", label: language === "mr" ? "हिन्दी" : language === "hi" ? "हिन्दी" : "Hindi" },
            ].map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={`quick-${cat.id}`}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95",
                    isSelected
                      ? "bg-[#800020] text-white dark:bg-[#E5B869] dark:text-[#18080A] font-bold shadow-xs ring-2 ring-[#800020]/25 dark:ring-[#E5B869]/30"
                      : "bg-[#F3ECE3]/70 dark:bg-[#25181C] text-stone-700 dark:text-stone-300 hover:bg-[#E5DDD0] dark:hover:bg-[#332228] border border-[#E5DDD0] dark:border-[#332228]"
                  )}
                >
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input Bar & Applied Filter Pills */}
          <div className="bg-white dark:bg-[#1E1418] p-4 rounded-2xl border border-[#E5DDD0] dark:border-[#332228] shadow-2xs space-y-3 transition-colors">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-96">
                <PhoneticInput
                  value={query}
                  onValueChange={setQuery}
                  placeholder={
                    language === "mr"
                      ? "पुस्तकाचे नाव, लेखक किंवा विषय शोधा..."
                      : language === "hi"
                        ? "पुस्तक, लेखक या विषय से खोजें..."
                        : "Search books by title, author, or subject..."
                  }
                  className="w-full rounded-full border border-[#E5DDD0] dark:border-[#332228] bg-[#FAF8F5] dark:bg-[#180E11] py-2.5 pl-4 pr-10 text-xs sm:text-sm text-gray-900 dark:text-[#FAF2E8] placeholder:text-stone-400 dark:placeholder-stone-500 focus:border-[#800020] dark:focus:border-[#E5B869] focus:bg-white dark:focus:bg-[#1E1418] focus:outline-none focus:ring-1 focus:ring-[#800020]"
                />
                {isLoading ? (
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center pr-0.5">
                    <BobbingDots size="sm" className="text-[#800020] dark:text-[#E5B869]" duration={0.8} />
                  </div>
                ) : (
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 dark:text-stone-500" />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400 font-devanagari">
                <div className="flex items-center gap-3">
                  <span>
                    {language === "mr" ? "मुद्रित संग्रह:" : language === "hi" ? "मुद्रित संग्रह:" : "Printed Collection:"}{" "}
                    <span className="font-extrabold text-[#800020] dark:text-[#E5B869] text-sm">३९,९५३</span>{" "}
                    <span className="text-stone-300 dark:text-[#332228]">|</span>{" "}
                    {language === "mr" ? "ऑनलाइन नोंदी:" : language === "hi" ? "ऑनलाइन प्रविष्टियाँ:" : "Online Records:"}{" "}
                    <span className="font-extrabold text-[#800020] dark:text-[#E5B869] text-sm">{totalOnlineRecords}</span>{" "}
                    <span className="text-stone-300 dark:text-[#332228]">|</span>{" "}
                    {language === "mr" ? "दाखवत आहे:" : language === "hi" ? "दिखा रहे हैं:" : "Showing:"}{" "}
                    <span className="font-bold text-[#800020] dark:text-[#E5B869] text-sm">{filteredItems.length}</span>{" "}
                    {language === "mr" ? "ग्रंथ" : language === "hi" ? "ग्रंथ" : "books"}
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsRequestModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-full bg-[#800020] hover:bg-[#66001A] text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer font-marathi-body"
                  >
                    <BookPlus className="h-3.5 w-3.5" />
                    <span>{language === "mr" ? "+ ग्रंथ मागणी" : language === "hi" ? "+ पुस्तक मांग" : "+ Request a Book"}</span>
                  </button>
                </div>

                {/* View Format Switcher (Default: List) */}
                <div className="flex items-center gap-1 bg-[#F3ECE3] dark:bg-[#180E11] p-1 rounded-xl border border-[#E5DDD0] dark:border-[#332228]">
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                      viewMode === "list"
                        ? "bg-white dark:bg-[#1E1418] text-[#800020] dark:text-[#E5B869] shadow-2xs font-extrabold border border-[#E5DDD0] dark:border-[#332228]"
                        : "text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-[#FAF2E8]"
                    )}
                    title={language === "en" ? "List View" : "सूची स्वरूप"}
                  >
                    <LayoutList className="h-3.5 w-3.5" />
                    <span>{language === "en" ? "List" : language === "hi" ? "सूची" : "सूची"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                      viewMode === "grid"
                        ? "bg-white dark:bg-[#1E1418] text-[#800020] dark:text-[#E5B869] shadow-2xs font-extrabold border border-[#E5DDD0] dark:border-[#332228]"
                        : "text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-[#FAF2E8]"
                    )}
                    title={language === "en" ? "Grid View" : "दालन स्वरूप"}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>{language === "en" ? "Grid" : language === "hi" ? "ग्रिड" : "दालन"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Shopping-Site Applied Filter Pills Bar */}
            {(selectedLanguage !== "all" || selectedCategory !== "all" || query) && (
              <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[#E5DDD0]/70 dark:border-[#332228]/70 text-xs">
                <span className="text-stone-500 dark:text-stone-400 font-semibold text-[11px]">
                  {language === "en" ? "Applied Filters:" : language === "hi" ? "लागू फिल्टर:" : "निवडलेली गाळणी:"}
                </span>

                {selectedLanguage !== "all" && (
                  <button
                    type="button"
                    onClick={() => setSelectedLanguage("all")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#800020]/10 dark:bg-[#800020]/25 text-[#800020] dark:text-[#E5B869] border border-[#800020]/30 font-bold hover:bg-[#800020]/20 transition-all cursor-pointer"
                  >
                    <span>
                      {selectedLanguage === "mr" ? "मराठी" : selectedLanguage === "hi" ? "हिन्दी" : selectedLanguage === "sa" ? "संस्कृत" : "English"}
                    </span>
                    <span className="text-[10px] leading-none opacity-80 font-mono">✕</span>
                  </button>
                )}

                {selectedCategory !== "all" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#800020]/10 dark:bg-[#800020]/25 text-[#800020] dark:text-[#E5B869] border border-[#800020]/30 font-bold hover:bg-[#800020]/20 transition-all cursor-pointer"
                  >
                    <span>{selectedCategory}</span>
                    <span className="text-[10px] leading-none opacity-80 font-mono">✕</span>
                  </button>
                )}

                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700 font-bold hover:bg-stone-300 transition-all cursor-pointer"
                  >
                    <span>&ldquo;{query}&rdquo;</span>
                    <span className="text-[10px] leading-none opacity-80 font-mono">✕</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSelectedLanguage("all");
                    setSelectedCategory("all");
                    setQuery("");
                  }}
                  className="text-xs text-[#800020] dark:text-[#E5B869] font-bold hover:underline cursor-pointer ml-1"
                >
                  {language === "en" ? "Clear all" : "सर्व काढा"}
                </button>
              </div>
            )}
          </div>

          {/* Books Results (Default: List Format) */}
          {filteredItems.length > 0 ? (
            <>
              {viewMode === "list" ? (
              /* ========================================================
                 LIST FORMAT (DEFAULT) — Authentic Library Catalogue Cards
                 ======================================================== */
              <div className="space-y-4">
                {paginatedItems.map((book) => (
                  <div
                    key={book.id}
                    className="bg-white dark:bg-[#1E1418] rounded-2xl border border-[#E5DDD0] dark:border-[#332228] p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-2xs hover:shadow-md hover:border-[#800020] dark:hover:border-[#E5B869] transition-all group"
                  >
                    {/* Left: Cover and Core Meta */}
                    <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
                      {/* Book Miniature Cover */}
                      <Link
                        href={`/catalogue/${book.id}`}
                        className="w-24 sm:w-28 shrink-0 aspect-[2/3] rounded-lg overflow-hidden border border-[#E5DDD0] dark:border-[#332228] bg-[#FAF8F5] dark:bg-[#180E11] relative shadow-[2px_4px_10px_rgba(0,0,0,0.12)] group-hover:shadow-[3px_6px_16px_rgba(0,0,0,0.18)] transition-shadow"
                      >
                        {book.coverImage ? (
                          <Image
                            src={book.coverImage}
                            alt={language === "en" ? book.titleEn || book.title : book.titleMarathi || book.title}
                            fill
                            className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                            sizes="112px"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center p-2 text-center h-full w-full bg-gradient-to-br from-[#800020] to-[#550015] text-white">
                            <BookOpen className="h-6 w-6 text-[#E5B869] mb-1" />
                            <span className="text-[9px] font-bold line-clamp-2 leading-tight">
                              {language === "en" ? book.titleEn || book.title : book.titleMarathi || book.title}
                            </span>
                          </div>
                        )}
                      </Link>

                      {/* Bibliographic Info */}
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-[#800020]/10 dark:bg-[#800020]/25 text-[#800020] dark:text-[#E5B869] font-bold border border-[#800020]/20 dark:border-[#800020]/40">
                            {language === "en" ? book.categoryEn || book.category : book.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-[#332228] text-stone-700 dark:text-stone-300 font-medium">
                            {LANGUAGE_BADGE[book.language]?.[langIdx] ?? book.language}
                          </span>
                          {book.rating > 0 && (
                            <div className="flex items-center gap-1 text-amber-600 dark:text-[#E5B869] font-bold bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200/60 dark:border-amber-800/40">
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                              <span>{book.rating.toFixed(1)}</span>
                            </div>
                          )}
                          <span className="text-stone-400 dark:text-stone-500 text-[10px] font-mono">
                            {book.year}
                          </span>
                        </div>

                        <h3 className="font-devanagari text-base sm:text-lg font-bold text-gray-900 dark:text-[#FAF2E8] leading-snug group-hover:text-[#800020] dark:group-hover:text-[#E5B869] transition-colors">
                          <Link href={`/catalogue/${book.id}`}>
                            {language === "en" ? book.titleEn || book.title : book.titleMarathi || book.title}
                          </Link>
                        </h3>

                        <p className="text-xs sm:text-sm font-semibold text-[#800020] dark:text-[#E5B869] font-devanagari">
                          {language === "en" ? book.authorEn || book.author : book.authorMarathi || book.author}
                        </p>

                        <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-2 leading-relaxed font-devanagari">
                          {language === "en"
                            ? book.description && !/[\u0900-\u097F]/.test(book.description)
                              ? book.description
                              : `${book.titleEn || book.title} — by ${book.authorEn || book.author}${book.categoryEn ? ` (${book.categoryEn})` : ""}`
                            : book.descriptionMarathi || book.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-stone-500 dark:text-stone-400 font-mono">
                          <span>
                            <strong className="text-stone-700 dark:text-[#FAF2E8] font-devanagari">
                              {language === "mr" ? "वर्गीकरण:" : language === "hi" ? "वर्गीकरण:" : "Classification:"}
                            </strong>{" "}
                            {book.isbn || book.callNumber}
                          </span>
                          <span>•</span>
                          <span>
                            <strong className="text-stone-700 dark:text-[#FAF2E8] font-devanagari">
                              {language === "mr" ? "कप्पा:" : language === "hi" ? "शैल्फ:" : "Shelf:"}
                            </strong>{" "}
                            {book.shelf || (language === "mr" ? "मुख्य वाचन कक्ष" : language === "hi" ? "मुख्य पठन कक्ष" : "Main Reading Hall")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="w-full md:w-44 shrink-0 flex flex-col sm:flex-row md:flex-col gap-2 pt-2 md:pt-0 border-t md:border-t-0 md:border-l border-[#E5DDD0] dark:border-[#332228] md:pl-5 justify-center">
                      <Link
                        href={`/catalogue/${book.id}`}
                        className="w-full rounded-lg bg-[#800020] hover:bg-[#66001A] text-white py-2 px-3 text-center text-xs font-bold transition-all flex items-center justify-center gap-2 font-devanagari shadow-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{language === "mr" ? "तपशील पहा" : language === "hi" ? "विवरण देखें" : "View Details"}</span>
                      </Link>

                      <a
                        href={book.goodreadsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full rounded-lg border border-[#E5DDD0] dark:border-[#332228] bg-[#FAF8F5] dark:bg-[#180E11] hover:bg-[#F3ECE3] dark:hover:bg-[#25151C] text-stone-800 dark:text-[#FAF2E8] py-2 px-3 text-center text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                        title={language === "mr" ? "गुडरीड्सवर पहा" : language === "hi" ? "Goodreads पर देखें" : "View on Goodreads"}
                      >
                        <ExternalLink className="h-3 w-3 opacity-70" />
                        <span>{language === "mr" ? "पुस्तक समीक्षा" : language === "hi" ? "पुस्तक समीक्षा" : "Book Reviews"}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* ========================================================
                 GRID FORMAT (ALTERNATIVE)
                 ======================================================== */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {paginatedItems.map((book) => (
                  <div
                    key={book.id}
                    className="bg-white dark:bg-[#1E1418] rounded-2xl border border-[#E5DDD0] dark:border-[#332228] p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-[#800020] dark:hover:border-[#E5B869] transition-all group"
                  >
                    <div>
                      {/* 3D Interactive Framer Book Cover Area */}
                      <div className="flex justify-center mb-3 py-1">
                        <Framer3DBook
                          title={language === "en" ? book.titleEn || book.title : book.titleMarathi || book.title}
                          author={language === "en" ? book.authorEn || book.author : book.authorMarathi || book.author}
                          coverImage={book.coverImage}
                          isbn={book.isbn || book.callNumber}
                          width={170}
                          height={255}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-1 text-amber-600 dark:text-[#E5B869] font-bold bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-200/60 dark:border-amber-800/40">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            <span>{book.rating.toFixed(1)}</span>
                            <span className="text-[10px] text-stone-500 dark:text-stone-400 font-normal">
                              ({book.ratingsCount.toLocaleString()})
                            </span>
                          </div>
                          <span className="text-[10px] text-stone-400 dark:text-stone-500 font-mono">{book.year}</span>
                        </div>

                        <h3 className="font-devanagari text-base font-bold text-gray-900 dark:text-[#FAF2E8] leading-snug group-hover:text-[#800020] dark:group-hover:text-[#E5B869] transition-colors line-clamp-1">
                          {language === "en" ? book.titleEn || book.title : book.titleMarathi || book.title}
                        </h3>

                        <p className="text-xs font-semibold text-[#800020] dark:text-[#E5B869] font-devanagari line-clamp-1">
                          {language === "en" ? book.authorEn || book.author : book.authorMarathi || book.author}
                        </p>

                        <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-2 leading-relaxed font-devanagari">
                          {language === "en"
                            ? book.description && !/[\u0900-\u097F]/.test(book.description)
                              ? book.description
                              : `${book.titleEn || book.title} — by ${book.authorEn || book.author}${book.categoryEn ? ` (${book.categoryEn})` : ""}`
                            : book.descriptionMarathi || book.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-[#E5DDD0] dark:border-[#332228] space-y-2">
                      <Link
                        href={`/catalogue/${book.id}`}
                        className="w-full rounded-lg bg-[#800020] hover:bg-[#66001A] text-white py-2 text-center text-xs font-bold transition-all flex items-center justify-center gap-2 font-devanagari shadow-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{language === "mr" ? "तपशील पहा" : language === "hi" ? "विवरण देखें" : "View Details"}</span>
                      </Link>

                      <a
                        href={book.goodreadsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full rounded-lg border border-[#E5DDD0] dark:border-[#332228] bg-[#FAF8F5] dark:bg-[#180E11] hover:bg-[#F3ECE3] dark:hover:bg-[#25151C] text-stone-800 dark:text-[#FAF2E8] py-1.5 text-center text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                        title={language === "mr" ? "गुडरीड्सवर पहा" : language === "hi" ? "Goodreads पर देखें" : "View on Goodreads"}
                      >
                        <ExternalLink className="h-3 w-3 opacity-70" />
                        <span>{language === "mr" ? "पुस्तक समीक्षा" : language === "hi" ? "पुस्तक समीक्षा" : "Book Reviews"}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Server-safe Client Pagination Controls Bar */}
            {totalPages > 1 && (
              <div className="mt-8 pt-6 border-t border-[#E5DDD0] dark:border-[#332228] flex flex-col sm:flex-row items-center justify-between gap-4 font-devanagari select-none">
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {language === "mr" ? "दाखवत आहे:" : language === "hi" ? "प्रदर्शित:" : "Showing:"}{" "}
                  <span className="font-bold text-[#800020] dark:text-[#E5B869]">
                    {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredItems.length)}
                  </span>{" "}
                  / {filteredItems.length} {language === "mr" ? "ग्रंथ" : "books"} (पृष्ठ {currentPage} / {totalPages})
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 380, behavior: "smooth" });
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all border",
                      currentPage === 1
                        ? "opacity-40 cursor-not-allowed bg-stone-100 dark:bg-stone-800 text-stone-400 border-transparent"
                        : "cursor-pointer bg-white dark:bg-[#1E1418] text-[#800020] dark:text-[#E5B869] border-[#E5DDD0] dark:border-[#332228] hover:bg-[#F3ECE3] dark:hover:bg-[#25151C]"
                    )}
                    aria-label="मागील पृष्ठ"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>{language === "mr" ? "मागील" : language === "hi" ? "पिछला" : "Prev"}</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setCurrentPage(p);
                        window.scrollTo({ top: 380, behavior: "smooth" });
                      }}
                      className={cn(
                        "w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center",
                        p === currentPage
                          ? "bg-[#800020] text-white shadow-xs font-extrabold"
                          : "bg-white dark:bg-[#1E1418] text-stone-700 dark:text-stone-300 border border-[#E5DDD0] dark:border-[#332228] hover:bg-[#F3ECE3] dark:hover:bg-[#25151C]"
                      )}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 380, behavior: "smooth" });
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all border",
                      currentPage === totalPages
                        ? "opacity-40 cursor-not-allowed bg-stone-100 dark:bg-stone-800 text-stone-400 border-transparent"
                        : "cursor-pointer bg-white dark:bg-[#1E1418] text-[#800020] dark:text-[#E5B869] border-[#E5DDD0] dark:border-[#332228] hover:bg-[#F3ECE3] dark:hover:bg-[#25151C]"
                    )}
                    aria-label="पुढील पृष्ठ"
                  >
                    <span>{language === "mr" ? "पुढील" : language === "hi" ? "अगला" : "Next"}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
          ) : isLoading ? (
            <div className="bg-white dark:bg-[#1E1418] rounded-2xl border border-[#E5DDD0] dark:border-[#332228] p-16 text-center font-devanagari flex flex-col items-center justify-center gap-3">
              <BobbingDots size="lg" className="text-[#800020] dark:text-[#E5B869]" duration={0.8} />
              <p className="text-xs font-bold text-stone-600 dark:text-stone-300">
                {language === "mr" ? "ग्रंथसंग्रह शोधत आहे..." : language === "hi" ? "ग्रन्थ सूची खोजी जा रही है..." : "Searching library catalogue..."}
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1E1418] rounded-2xl border border-[#E5DDD0] dark:border-[#332228] p-12 text-center font-devanagari">
              <BookOpen className="h-10 w-10 text-stone-300 dark:text-[#E5B869] mx-auto mb-3" />
              <h3 className="text-base font-bold text-stone-800 dark:text-[#FAF2E8]">
                {language === "mr" ? "एकही पुस्तक सापडले नाही" : language === "hi" ? "कोई पुस्तक नहीं मिली" : "No Books Found"}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                {language === "mr"
                  ? "कृपया वेगळा शब्द शोधून पहा किंवा गाळणी बदला."
                  : language === "hi"
                    ? "कृपया अन्य शब्द खोजें या फिल्टर बदलें।"
                    : "Try searching with a different author name or book title."}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLanguage("all");
                    setSelectedCategory("all");
                    setQuery("");
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#800020] text-white text-xs font-bold hover:bg-[#66001A] transition-all shadow-xs cursor-pointer"
                >
                  <span>
                    {language === "mr" ? "गाळणी रीसेट करा" : language === "hi" ? "फिल्टर रीसेट करें" : "Reset filters"}
                  </span>
                </button>
                <Link
                  href="/membership"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5DDD0] dark:border-[#332228] hover:bg-[#F3ECE3] dark:hover:bg-[#180E11] text-stone-800 dark:text-stone-200 text-xs font-bold transition-all"
                >
                  <span>
                    {language === "mr" ? "ग्रंथालय सभासद व्हा" : language === "hi" ? "ग्रन्थालय सदस्य बनें" : "Become a Member"}
                  </span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Book Request Modal */}
      <BookRequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
      />
    </>
  );
}

function CatalogueLoader({ label }: { label: string }) {
  return (
    <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 text-stone-600 dark:text-[#D5C0AE]">
      <BobbingDots size="lg" className="text-[#800020] dark:text-[#E5B869]" />
      <span className="text-xs font-bold font-marathi-heading">{label}</span>
    </div>
  );
}

function CatalogueLayout({ isAuthorsView }: { isAuthorsView: boolean }) {
  const { language } = useLanguage();

  return (
    <>
      <Navbar />
      <main id="main-content" className="font-marathi-body bg-[#FAF8F5] dark:bg-[#120B0D] text-stone-900 dark:text-[#FAF2E8] min-h-screen transition-colors">
        {isAuthorsView ? (
          <PageHeader
            title={
              language === "mr"
                ? "लेखक व साहित्यिक"
                : language === "hi"
                  ? "लेखक एवं साहित्यकार"
                  : "Authors & Literary Voices"
            }
            subtitle={
              language === "mr"
                ? "साहित्य निकेतनच्या संग्रहातील लेखकांची छायाचित्रे, परिचय आणि त्यांची सर्व पुस्तके एकाच ठिकाणी. लेखक निवडा आणि त्यांची कृती पहा."
                : language === "hi"
                  ? "साहित्य निकेतन संग्रह के लेखकों के चित्र, परिचय और उनकी सभी पुस्तकें एक ही स्थान पर। लेखक चुनें और उनकी कृतियाँ देखें।"
                  : "Portraits, biographies and complete works of the writers in the Sahitya Niketan collection — choose an author to open their artist-style page."
            }
          />
        ) : (
          <PageHeader
            title={
              language === "mr"
                ? "साहित्य निकेतन ग्रंथसूची व संदर्भ संग्रह"
                : language === "hi"
                  ? "साहित्य निकेतन ग्रन्थ सूची एवं संदर्भ संग्रह"
                  : "Library Catalogue & Heritage Stacks"
            }
            subtitle={
              language === "mr"
                ? "साहित्य निकेतन ग्रंथालयातील ३९,९५३ मुद्रित ग्रंथांचा प्रत्यक्ष संग्रह. ऑनलाइन ग्रंथसूचीत नोंदी टप्प्याटप्प्याने समाविष्ट होत आहेत; उपलब्ध नोंदी लेखक, विषय व भाषेनुसार शोधा."
                : language === "hi"
                  ? "साहित्य निकेतन पुस्तकालय का ३९,९५३ मुद्रित ग्रंथों का प्रत्यक्ष संग्रह। ऑनलाइन ग्रंथ सूची में प्रविष्टियाँ चरणबद्ध रूप से जोड़ी जा रही हैं; उपलब्ध प्रविष्टियाँ लेखक, विषय एवं भाषा के अनुसार खोजें।"
                  : "The library's physical collection of 39,953 printed books, reference volumes and archival manuscripts. Online catalogue records are added in phases; search the records currently available by author, subject and language."
            }
          />
        )}

        <section className="section py-10">
          {isAuthorsView ? (
            <Suspense
              fallback={
                <CatalogueLoader
                  label={
                    language === "mr"
                      ? "लेखक लोड होत आहेत..."
                      : language === "hi"
                        ? "लेखक लोड हो रहे हैं..."
                        : "Loading authors..."
                  }
                />
              }
            >
              <AuthorsView />
            </Suspense>
          ) : (
            <Suspense
              fallback={
                <CatalogueLoader
                  label={
                    language === "mr"
                      ? "ग्रंथसूची लोड होत आहे..."
                      : language === "hi"
                        ? "ग्रन्थ सूची लोड हो रही है..."
                        : "Loading catalogue..."
                  }
                />
              }
            >
              <CatalogueContent />
            </Suspense>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

function CatalogueRoute() {
  const searchParams = useSearchParams();
  return <CatalogueLayout isAuthorsView={searchParams.get("filter") === "authors"} />;
}

/**
 * Client entry for the catalogue route. `initialFilter` comes from the server
 * page so the Suspense fallback renders the correct header for
 * `/catalogue?filter=authors` before hydration.
 */
export function CatalogueClient({ initialFilter }: { initialFilter: string }) {
  return (
    <Suspense fallback={<CatalogueLayout isAuthorsView={initialFilter === "authors"} />}>
      <CatalogueRoute />
    </Suspense>
  );
}
