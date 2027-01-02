"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookHeart,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Search,
  Star,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

export interface HomeBookCard {
  id: string;
  title: string;
  titleEn: string;
  author: string;
  authorEn: string;
  coverUrl: string | null;
  year: string;
  category: string;
  categoryEn: string;
  rating: number;
}

export interface HomeActivityItem {
  id: string;
  kind: "notice" | "event" | "story";
  title: string;
  meta: string;
  href: string;
}

const DEVA_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
function toDeva(v: string | number): string {
  return String(v).replace(/\d/g, (d) => DEVA_DIGITS[Number(d)]);
}

/* ------------------------------------------------------------------ */
/* 1. Editorial Hero + Practical Visit Info + Instant Search          */
/* ------------------------------------------------------------------ */

export function HomeEditorialHero() {
  const { language } = useLanguage();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/catalogue?q=${encodeURIComponent(trimmed)}` : "/catalogue");
  };

  return (
    <section className="border-b border-[#E5DAC6] bg-[#FAF6EE] dark:border-[#2C1E23] dark:bg-[#120B0D]">
      <div className="section max-w-6xl py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Clear human promise + search + actions + practical hours */}
          <div className="lg:col-span-7">
            <p
              className={cn(
                "text-xs font-bold text-[#800020] dark:text-[#E5B869] sm:text-[13px]",
                isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
              )}
            >
              {t(
                "महाराष्ट्र शासन वर्ग 'अ' · स्थापना १ ऑगस्ट १९४५",
                "महाराष्ट्र शासन वर्ग 'अ' · स्थापना १ अगस्त १९४५",
                "Govt. Grade 'A' Public Library · Est. 1 August 1945"
              )}
            </p>

            <h1
              className={cn(
                headingFont,
                "mt-2.5 text-3xl font-bold leading-[1.2] text-[#1E1915] dark:text-[#FAF2E8] sm:text-5xl"
              )}
              style={{ textWrap: "balance" }}
            >
              {t(
                "अंबाजोगाईचे ८१ वर्षांचे जिवंत ज्ञानपीठ",
                "अंबाजोगाई की ८१ वर्षों की जीवंत ज्ञान परंपरा",
                "Ambajogai's Living Home for Books Since 1945"
              )}
            </h1>

            <p className="mt-3.5 max-w-xl text-[15px] leading-[1.78] text-[#4E4237] dark:text-[#D5C2B4] sm:text-[16.5px]">
              {t(
                "३९,९५३+ मुद्रित ग्रंथ, शांत अभ्यासिका, वर्तमानपत्र वाचन कक्ष आणि दुर्मीळ मोडी व संस्कृत हस्तलिखिते — सर्व वाचक व विद्यार्थ्यांसाठी.",
                "३९,९५३+ मुद्रित पुस्तकें, शांत अध्ययन कक्ष, समाचारपत्र वाचनालय और दुर्लभ पाण्डुलिपियाँ — सभी पाठकों व छात्रों के लिए।",
                "39,953+ printed books, a quiet study hall, daily newspapers, and rare Modi & Sanskrit manuscripts — open to every reader and student."
              )}
            </p>

            {/* Instant book search */}
            <form onSubmit={handleSearch} className="mt-6 flex max-w-lg items-center gap-2">
              <div className="relative flex-1">
                <label htmlFor="home-book-search" className="sr-only">
                  {t("पुस्तक किंवा लेखक शोधा", "पुस्तक या लेखक खोजें", "Search books or authors")}
                </label>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7868]"
                  aria-hidden="true"
                />
                <input
                  id="home-book-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t(
                    "पुस्तक, लेखक किंवा विषय शोधा…",
                    "पुस्तक, लेखक या विषय खोजें…",
                    "Search books, authors, or subjects…"
                  )}
                  className="h-12 w-full rounded-full border border-[#D8C9B0] bg-[#FFFCF6] pl-11 pr-4 text-sm text-[#1E1915] outline-none transition-[border-color,box-shadow] placeholder:text-[#968678] focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15 dark:border-[#3A282E] dark:bg-[#1A1215] dark:text-[#FAF2E8] dark:placeholder:text-[#867378] dark:focus:border-[#E5B869] dark:focus:ring-[#E5B869]/15"
                />
              </div>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-full bg-[#800020] px-5 text-sm font-bold text-[#FFF9F0] transition-colors hover:bg-[#66001A] dark:bg-[#E5B869] dark:text-[#18080A] dark:hover:bg-[#D9A94F]"
              >
                {t("शोधा", "खोजें", "Search")}
              </button>
            </form>

            {/* Primary CTAs */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/catalogue"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#800020] transition-colors hover:underline dark:text-[#E5B869]"
              >
                <span>{t("संपूर्ण ग्रंथसूची पहा", "संपूर्ण ग्रंथसूची देखें", "Browse full catalogue")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span aria-hidden="true" className="text-[#C8B9A6] dark:text-[#4A383E]">
                ·
              </span>
              <Link
                href="/membership"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5C4E42] transition-colors hover:text-[#800020] dark:text-[#C4B4A6] dark:hover:text-[#E5B869]"
              >
                <span>{t("सभासद व्हा", "सदस्य बनें", "Join the library")}</span>
              </Link>
            </div>

            {/* Quiet practical hours & location strip */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E5DAC6] pt-4 text-xs font-medium text-[#6B5D51] dark:border-[#2C1E23] dark:text-[#B8A699]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#800020] dark:text-[#E5B869]" aria-hidden="true" />
                <span>
                  {t(
                    "स. ८.०० ते रा. ८.३० · शनिवार बंद",
                    "प्रातः ८.०० से रात्रि ८.३० · शनिवार बंद",
                    "8:00 AM – 8:30 PM · Closed Saturdays"
                  )}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#800020] dark:text-[#E5B869]" aria-hidden="true" />
                <span>
                  {t(
                    "मंडई बाजार रोड, अंबाजोगाई",
                    "मंडई बाजार रोड, अंबाजोगाई",
                    "Mandai Bazar Road, Ambajogai"
                  )}
                </span>
              </span>
            </div>
          </div>

          {/* Right: Clean authentic library photograph (zero overlapping text) */}
          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-2xl border border-[#DFD2BC] bg-[#FFFCF6] p-2 shadow-[0_20px_50px_-28px_rgba(45,18,12,0.35)] dark:border-[#332228] dark:bg-[#1A1215]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#EAE0CE]">
                <Image
                  src="/images/real/library_vintage_books.webp"
                  alt={t(
                    "साहित्य निकेतन ग्रंथालयातील दुर्मीळ ग्रंथ संग्रह",
                    "साहित्य निकेतन पुस्तकालय का दुर्लभ ग्रंथ संग्रह",
                    "Archival rare book collection inside Sahitya Niketan Library"
                  )}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 440px"
                  className="object-cover"
                />
              </div>
              <figcaption className="px-2 pb-1 pt-2.5 text-center text-[11.5px] font-medium text-[#6B5D51] dark:text-[#B8A699]">
                {t(
                  "साहित्य निकेतनचा प्रत्यक्ष दुर्मीळ ग्रंथसंग्रह — अंबाजोगाई",
                  "साहित्य निकेतन का प्रत्यक्ष दुर्लभ ग्रंथ संग्रह — अंबाजोगाई",
                  "Authentic archival shelves at Sahitya Niketan, Ambajogai"
                )}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Slim Trust Bar (one crisp horizontal row)                       */
/* ------------------------------------------------------------------ */

export function HomeTrustBar() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  const stats = [
    { value: isEn ? "39,953+" : "३९,९५३+", label: t("मुद्रित ग्रंथ", "मुद्रित पुस्तकें", "Printed volumes") },
    { value: isEn ? "81+" : "८१+", label: t("वर्षे अखंड सेवा", "वर्ष अविरत सेवा", "Years serving") },
    { value: isEn ? "4" : "४", label: t("संग्रहातील भाषा", "संग्रह की भाषाएँ", "Languages") },
    { value: isEn ? "15+ / 60+" : "१५+ / ६०+", label: t("वृत्तपत्रे व नियतकालिके", "समाचारपत्र व पत्रिकाएँ", "Dailies & magazines") },
  ];

  return (
    <section
      aria-label={t("ग्रंथालय माहिती", "पुस्तकालय जानकारी", "Library at a glance")}
      className="border-y border-[#E5DAC6] bg-[#FAF6EE] dark:border-[#2C1E23] dark:bg-[#120B0D]"
    >
      <div className="section max-w-5xl py-8 sm:py-10">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4 md:divide-x md:divide-[#E5DAC6] dark:md:divide-[#2C1E23]">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-center text-center md:px-4">
              <dt className="mt-1.5 text-xs font-medium text-[#6B5D51] dark:text-[#B8A699] sm:text-[13px]">
                {s.label}
              </dt>
              <dd
                className={cn(
                  headingFont,
                  "text-3xl font-bold leading-none tabular-nums text-[#800020] dark:text-[#E5B869] sm:text-[34px]"
                )}
              >
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. What's Inside — 3 Practical Pillars                             */
/* ------------------------------------------------------------------ */

export function HomePillarsSection() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  const pillars = [
    {
      image: "/images/real/library_window.webp",
      title: t("अभ्यासिका दालन", "अध्ययन कक्ष", "Quiet Study Hall"),
      desc: t(
        "स्पर्धा परीक्षा व विद्यार्थ्यांसाठी शांत, हवेशीर अभ्यासिका आणि संदर्भ ग्रंथांची सोय.",
        "प्रतियोगी परीक्षाओं व छात्रों के लिए शांत अध्ययन कक्ष और संदर्भ ग्रंथ सुविधा।",
        "A calm, focused study space with reference books for students and exam aspirants."
      ),
      href: "/library",
      cta: t("सुविधा पहा", "सुविधाएँ देखें", "Explore facilities"),
    },
    {
      image: "/images/real/library_cupboards.webp",
      title: t("वाचन कक्ष व वृत्तपत्रे", "वाचनालय व पत्रिकाएँ", "Reading Room & Press"),
      desc: t(
        "ज्येष्ठ नागरिक व वाचकांसाठी १५+ दैनिक वर्तमानपत्रे आणि ६०+ निवडक नियतकालिके मोफत.",
        "वरिष्ठ नागरिकों व पाठकों के लिए १५+ दैनिक समाचारपत्र और ६०+ पत्रिकाएँ निःशुल्क।",
        "Free daily access to 15+ Marathi, Hindi & English newspapers and 60+ magazines."
      ),
      href: "/membership",
      cta: t("सभासदत्व माहिती", "सदस्यता जानकारी", "Membership details"),
    },
    {
      image: "/images/real/marathi_books_display.png",
      title: t("दुर्मीळ हस्तलिखिते", "दुर्लभ पाण्डुलिपियाँ", "Rare Manuscripts"),
      desc: t(
        "आद्यकवी मुकुंदराजकालीन 'विवेकसिंधू', संत दासोपंतांची परंपरा व मोडी लिपीतील सनदा.",
        "आद्यकवि मुकुंदराज कृत 'विवेकसिंधु', सन्त दासोपंत परंपरा व मोडी लिपि दस्तावेज़।",
        "Preserved heritage writings of Mukundraj, Sant Dasopant, and Modi script records."
      ),
      href: "/history",
      cta: t("इतिहास वाचा", "इतिहास पढ़ें", "Read history"),
    },
  ];

  return (
    <section className="border-b border-[#E5DAC6] bg-[#FAF6EE] py-14 dark:border-[#2C1E23] dark:bg-[#120B0D] sm:py-20">
      <div className="section max-w-6xl">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D8C9B0] pb-2.5 dark:border-[#3A282E]">
          <h2 className="flex items-center gap-2.5 font-marathi-body text-[17px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-lg">
            <span aria-hidden="true" className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]" />
            <span>{t("ग्रंथालयात काय उपलब्ध आहे", "पुस्तकालय में क्या उपलब्ध है", "What You Can Use Here")}</span>
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-3 md:gap-8">
          {pillars.map((item) => (
            <Link
              key={item.href + item.title}
              href={item.href}
              className="group flex flex-col rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-4 dark:focus-visible:ring-[#E5B869] dark:focus-visible:ring-offset-[#120B0D]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#DFD2BC] bg-[#EAE0CE] dark:border-[#332228] dark:bg-[#22171B]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 360px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className={cn(headingFont, "mt-4 text-xl font-bold text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]")}>
                {item.title}
              </h3>
              <p className="mt-1.5 flex-1 text-[14.5px] leading-[1.7] text-[#5C4E42] dark:text-[#C4B4A6]">
                {item.desc}
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#800020] dark:text-[#E5B869]">
                <span>{item.cta}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Curated Books Shelf (zero duplicates with 3D Mrityunjay)        */
/* ------------------------------------------------------------------ */

export function HomeCuratedBooks({ books }: { books: HomeBookCard[] }) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  if (!books.length) return null;

  return (
    <section className="border-b border-[#E5DAC6] bg-[#FAF6EE] py-14 dark:border-[#2C1E23] dark:bg-[#120B0D] sm:py-20">
      <div className="section max-w-6xl">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#D8C9B0] pb-2.5 dark:border-[#3A282E]">
          <h2 className="flex items-center gap-2.5 font-marathi-body text-[17px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-lg">
            <span aria-hidden="true" className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]" />
            <span>{t("वाचन संग्रहातील निवडक पुस्तके", "संग्रह की चुनिंदा पुस्तकें", "From Our Shelves")}</span>
          </h2>
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#800020] hover:underline dark:text-[#E5B869]"
          >
            <span>{t("संपूर्ण ग्रंथसूची", "पूरी सूची देखें", "View all books")}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-6 sm:gap-x-5">
          {books.map((book) => {
            const title = isEn ? book.titleEn : book.title;
            const author = isEn ? book.authorEn : book.author;
            return (
              <li key={book.id}>
                <Link
                  href={`/catalogue/${book.id}`}
                  className="group flex h-full flex-col rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-offset-4 dark:focus-visible:ring-[#E5B869]"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-[#DFD2BC] bg-[#EFE8DC] shadow-[0_12px_26px_-18px_rgba(45,18,12,0.4)] transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_20px_34px_-16px_rgba(45,18,12,0.45)] dark:border-[#3A282E] dark:bg-[#23181C]">
                    {book.coverUrl ? (
                      <Image
                        src={book.coverUrl}
                        alt={title}
                        fill
                        sizes="(min-width: 768px) 16vw, 45vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#800020] to-[#3E0A12] p-3 text-center text-white">
                        <BookOpen className="h-5 w-5 text-[#E5B869]" aria-hidden="true" />
                        <span className={cn(headingFont, "line-clamp-3 text-xs font-bold leading-snug")}>
                          {title}
                        </span>
                      </div>
                    )}
                  </div>
                  <h3 className={cn(headingFont, "mt-2.5 line-clamp-2 text-[14.5px] font-bold leading-snug text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]")}>
                    {title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[11.5px] font-medium text-[#6B5D51] dark:text-[#B8A699]">
                    {author}
                  </p>
                  {book.rating > 0 && (
                    <p className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#8C6508] dark:text-[#E5B869]">
                      <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      <span>{isEn ? book.rating.toFixed(1) : toDeva(book.rating.toFixed(1))}</span>
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Live Activity (Notices, Upcoming Events, Stories)               */
/* ------------------------------------------------------------------ */

export function HomeLiveActivity({ items }: { items: HomeActivityItem[] }) {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  if (!items.length) return null;

  const badge = (kind: HomeActivityItem["kind"]) =>
    kind === "event"
      ? t("कार्यक्रम", "कार्यक्रम", "Event")
      : kind === "story"
        ? t("लेख", "लेख", "Story")
        : t("सूचना", "सूचना", "Notice");

  return (
    <section className="border-b border-[#E5DAC6] bg-[#F5EFE3] py-14 dark:border-[#2C1E23] dark:bg-[#160E11] sm:py-16">
      <div className="section max-w-6xl">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#D8C9B0] pb-2.5 dark:border-[#3A282E]">
          <h2 className="flex items-center gap-2.5 font-marathi-body text-[17px] font-bold text-[#800020] dark:text-[#E5B869] sm:text-lg">
            <span aria-hidden="true" className="inline-block h-4 w-1 rounded-full bg-[#800020] dark:bg-[#E5B869]" />
            <span>{t("ताज्या घडामोडी व सूचना", "ताज़ा समाचार व सूचनाएँ", "Latest Notices & Events")}</span>
          </h2>
          <Link
            href="/news"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#800020] hover:underline dark:text-[#E5B869]"
          >
            <span>{t("सर्व बातम्या पहा", "सभी समाचार देखें", "All news")}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-4 divide-y divide-[#E2D6C1] dark:divide-[#2C1E23]">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="group flex items-center gap-4 px-2 py-4 transition-colors hover:bg-[#FAF6EE]/80 dark:hover:bg-[#1E1418]"
              >
                <span className="shrink-0 rounded-full border border-[#D8C9B0] bg-[#FFFCF6] px-2.5 py-1 text-[11px] font-bold text-[#800020] dark:border-[#3A282E] dark:bg-[#1A1215] dark:text-[#E5B869]">
                  {badge(item.kind)}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className={cn(headingFont, "truncate text-[16px] font-bold text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869] sm:text-[18px]")}>
                    {item.title}
                  </h3>
                  {item.meta && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#6B5D51] dark:text-[#B8A699]">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      <span>{item.meta}</span>
                    </p>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#A89682] transition-transform group-hover:translate-x-1 group-hover:text-[#800020] dark:group-hover:text-[#E5B869]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Compact Heritage Split (replaces giant empty timeline)          */
/* ------------------------------------------------------------------ */

export function HomeHeritageSplit() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  return (
    <section className="border-b border-[#E5DAC6] bg-[#FAF6EE] py-14 dark:border-[#2C1E23] dark:bg-[#120B0D] sm:py-20">
      <div className="section max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DFD2BC] bg-[#EAE0CE] dark:border-[#332228] dark:bg-[#22171B]">
              <Image
                src="/images/ambajogai/shivleni-wide.webp"
                alt={t(
                  "अंबाजोगाई येथील प्राचीन शिवलेणी (हत्तीखाना) कातळकोरीव लेणी",
                  "अंबाजोगाई स्थित प्राचीन शिवलेणी गुफाएँ",
                  "Ancient rock-cut Shivleni caves in Ambajogai"
                )}
                fill
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p
              className={cn(
                "text-xs font-bold text-[#800020] dark:text-[#E5B869] sm:text-sm",
                isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
              )}
            >
              {t("अंबाजोगाई व साहित्य निकेतन", "अंबाजोगाई एवं साहित्य निकेतन", "Heritage of Ambajogai")}
            </p>
            <h2 className={cn(headingFont, "mt-2 text-2xl font-bold leading-[1.26] text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl")}>
              {t(
                "हैदराबाद मुक्ती संग्रामापासून मराठी साहित्याच्या जतनापर्यंत",
                "मुक्ति संग्राम से मराठी साहित्य के संरक्षण तक",
                "From the 1945 Freedom Era to Living Marathi Literature"
              )}
            </h2>
            <p className="mt-3.5 max-w-xl text-[15px] leading-[1.8] text-[#4E4237] dark:text-[#D5C2B4]">
              {t(
                "लोकमान्य टिळक पुण्यतिथीच्या दिवशी (१ ऑगस्ट १९४५) सात ध्येयवादी तरुणांनी सुरू केलेली ही संस्था आजही आद्यकवी मुकुंदराज व संत दासोपंतांच्या पावन भूमीत ज्ञानसेवा देत आहे.",
                "१ अगस्त १९४५ को सात युवाओं द्वारा स्थापित यह संस्था आज भी आद्यकवि मुकुंदराज एवं सन्त दासोपंत की भूमि में ज्ञान सेवा कर रही है।",
                "Started on 1 August 1945 by seven determined citizens of Ambajogai, Sahitya Niketan continues to safeguard Marathi literature in the land of Mukundraj and Sant Dasopant."
              )}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/history"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#800020] px-5 py-2.5 text-xs font-bold text-[#FFF9F0] transition-colors hover:bg-[#66001A] sm:text-sm"
              >
                <span>{t("संपूर्ण इतिहास", "पूरा इतिहास", "Our History")}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/founders"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C9B0] bg-[#FFFCF6] px-5 py-2.5 text-xs font-semibold text-[#1E1915] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#3A282E] dark:bg-[#1A1215] dark:text-[#FAF2E8] dark:hover:border-[#E5B869] sm:text-sm"
              >
                <span>{t("१९४५ चे संस्थापक", "१९४५ के संस्थापक", "1945 Founders")}</span>
              </Link>
              <Link
                href="/ambajogai-smruti"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8C9B0] bg-[#FFFCF6] px-5 py-2.5 text-xs font-semibold text-[#1E1915] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#3A282E] dark:bg-[#1A1215] dark:text-[#FAF2E8] dark:hover:border-[#E5B869] sm:text-sm"
              >
                <span>{t("अंबाजोगाई स्मृती", "अंबाजोगाई स्मृति", "Ambajogai Heritage")}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Warm Closing Invitation: Membership + Book Donation             */
/*    (always visible — zero opacity:0 scroll trap!)                  */
/* ------------------------------------------------------------------ */

export function HomeJoinAndDonate() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  return (
    <section className="bg-[#FAF6EE] py-14 dark:bg-[#120B0D] sm:py-20">
      <div className="section max-w-6xl">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {/* Card 1: Membership */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#DFD2BC] bg-[#FFFCF6] p-7 dark:border-[#332228] dark:bg-[#1A1215] sm:p-9">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#800020]/10 text-[#800020] dark:bg-[#E5B869]/15 dark:text-[#E5B869]">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className={cn(headingFont, "mt-4 text-2xl font-bold text-[#1E1915] dark:text-[#FAF2E8]")}>
                {t("सभासद व्हा", "सदस्य बनें", "Become a Member")}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-[1.75] text-[#5C4E42] dark:text-[#C4B4A6]">
                {t(
                  "पुस्तके घरी नेण्याची सोय, शांत अभ्यासिका आणि संदर्भ कक्ष — स्थानिक नागरिक, विद्यार्थी व अभ्यासकांसाठी खुले सभासदत्व.",
                  "पुस्तक निर्गमन, शांत अध्ययन कक्ष व संदर्भ सुविधा — नागरिकों, छात्रों व शोधार्थियों के लिए खुली सदस्यता।",
                  "Borrow books, use the quiet study hall, and explore our reference stacks. Open to citizens, students, and researchers."
                )}
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/membership"
                className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-6 py-2.5 text-sm font-bold text-[#FFF9F0] transition-colors hover:bg-[#66001A]"
              >
                <span>{t("सभासदत्व नियम व अर्ज", "नियम व आवेदन", "Rules & Join")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Card 2: Book Donation (ग्रंथ देणगी) */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#DFD2BC] bg-[#F6EFE2] p-7 dark:border-[#3A282E] dark:bg-[#221519] sm:p-9">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#C5A059]/20 text-[#7A5600] dark:bg-[#E5B869]/15 dark:text-[#E5B869]">
                <BookHeart className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className={cn(headingFont, "mt-4 text-2xl font-bold text-[#1E1915] dark:text-[#FAF2E8]")}>
                {t("ग्रंथ देणगी", "पुस्तक दान", "Donate a Book")}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-[1.75] text-[#5C4E42] dark:text-[#C4B4A6]">
                {t(
                  "आपल्याकडील सुस्थितीतील मराठी, हिंदी, इंग्रजी व स्पर्धा परीक्षा पुस्तके दान करा किंवा आप्तस्वकीयांच्या स्मरणार्थ ग्रंथ भेट द्या.",
                  "अच्छी स्थिति में मराठी, हिंदी, अंग्रेज़ी व प्रतियोगी परीक्षा पुस्तकें दान करें या प्रियजनों की स्मृति में ग्रंथ भेंट दें।",
                  "Share well-kept Marathi, Hindi, English, or study books — or dedicate a book or magazine subscription in memory of a loved one."
                )}
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#800020] bg-[#FFFCF6] px-6 py-2.5 text-sm font-bold text-[#800020] transition-colors hover:bg-[#800020] hover:text-white dark:border-[#E5B869] dark:bg-transparent dark:text-[#E5B869] dark:hover:bg-[#E5B869] dark:hover:text-[#18080A]"
              >
                <span>{t("ग्रंथ देणगीसाठी संपर्क साधा", "दान हेतु संपर्क करें", "Get in Touch to Donate")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
