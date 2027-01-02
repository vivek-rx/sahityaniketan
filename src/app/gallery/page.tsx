"use client";

import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  Suspense,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, FolderOpen, X } from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { FacebookFeedSection } from "@/components/gallery/facebook-feed-section";
import { LIBRARY_EVENTS, type LibraryEvent } from "@/lib/data/library-events";
import { BLUR_PLACEHOLDER } from "@/lib/image-utils";
import { BobbingDots } from "@/components/ui/bobbing-dots";
import { useLanguage } from "@/context/language-context";
import { hapticSelect, hapticTap } from "@/lib/haptics";

interface ViewerPhoto {
  id: string;
  url: string;
  caption: string;
  albumTitle: string;
  date?: string;
}

/** Authentic Ambajogai heritage photos stored in public/images/ambajogai/ */
const HERITAGE_PHOTOS: Array<{
  id: string;
  url: string;
  mr: string;
  hi: string;
  en: string;
}> = [
  {
    id: "amb-1",
    url: "/images/ambajogai/shivleni-wide.webp",
    mr: "प्राचीन शिवलेणी (हत्तीखाना), अंबाजोगाई",
    hi: "प्राचीन शिवलेणी (हाथीखाना), अंबाजोगाई",
    en: "Ancient Shivleni (Hattikhana) Caves, Ambajogai",
  },
  {
    id: "amb-2",
    url: "/images/ambajogai/ambajogai-temple-tank.webp",
    mr: "अंबाजोगाईतील प्राचीन मंदिर व तीर्थकुंड",
    hi: "अंबाजोगाई का प्राचीन मंदिर एवं तीर्थकुंड",
    en: "Historic Temple and Sacred Tank, Ambajogai",
  },
  {
    id: "amb-3",
    url: "/images/ambajogai/barakhambi-temple.webp",
    mr: "बाराखांबी मंदिर परिसर, अंबाजोगाई",
    hi: "बाराखंभी मंदिर परिसर, अंबाजोगाई",
    en: "Barakhambi Temple Heritage, Ambajogai",
  },
  {
    id: "amb-4",
    url: "/images/ambajogai/shivleni-caves.webp",
    mr: "कातळकोरीव शैलगृह स्थापत्य, अंबाजोगाई",
    hi: "शैलकृत गुफा स्थापत्य, अंबाजोगाई",
    en: "Rock-Cut Cave Architecture, Ambajogai",
  },
];

function GalleryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const eventParam = searchParams.get("event");
  const tabParam = searchParams.get("tab");
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  const [activeTab, setActiveTab] = useState<"all" | "albums" | "facebook">("all");
  const [viewerPhotos, setViewerPhotos] = useState<ViewerPhoto[] | null>(null);
  const [viewerIdx, setViewerIdx] = useState<number>(0);
  const touchStartX = useRef<number | null>(null);

  const eventLabel = useCallback(
    (e: LibraryEvent) =>
      isEn ? e.titleEn || e.title : isHi ? e.titleHi || e.title : e.title,
    [isEn, isHi]
  );

  const eventDate = useCallback(
    (e: LibraryEvent) =>
      isEn ? e.dateEn || e.date : isHi ? e.dateHi || e.date : e.date,
    [isEn, isHi]
  );

  /** Flat deduplicated wall of every real photograph (instant direct viewing). */
  const allPhotos = useMemo<ViewerPhoto[]>(() => {
    const seen = new Set<string>();
    const list: ViewerPhoto[] = [];

    for (const ev of LIBRARY_EVENTS) {
      const aTitle = eventLabel(ev);
      const aDate = eventDate(ev);
      for (const p of ev.photos) {
        if (!p.url || seen.has(p.url)) continue;
        seen.add(p.url);
        list.push({
          id: p.id,
          url: p.url,
          caption: isEn
            ? p.captionEn || aTitle
            : isHi
              ? p.captionHi || aTitle
              : p.caption || aTitle,
          albumTitle: aTitle,
          date: aDate,
        });
      }
    }

    for (const h of HERITAGE_PHOTOS) {
      if (seen.has(h.url)) continue;
      seen.add(h.url);
      list.push({
        id: h.id,
        url: h.url,
        caption: isEn ? h.en : isHi ? h.hi : h.mr,
        albumTitle: isEn
          ? "Ambajogai Heritage"
          : isHi
            ? "अंबाजोगाई विरासत"
            : "अंबाजोगाई वारसा",
      });
    }

    return list;
  }, [eventDate, eventLabel, isEn, isHi]);

  const openViewer = useCallback((photos: ViewerPhoto[], startIndex: number) => {
    if (!photos.length) return;
    hapticTap();
    setViewerPhotos(photos);
    setViewerIdx(startIndex);
  }, []);

  const openAlbum = useCallback(
    (event: LibraryEvent) => {
      const aTitle = eventLabel(event);
      const aDate = eventDate(event);
      const photos: ViewerPhoto[] = event.photos.map((p) => ({
        id: p.id,
        url: p.url,
        caption: isEn
          ? p.captionEn || aTitle
          : isHi
            ? p.captionHi || aTitle
            : p.caption || aTitle,
        albumTitle: aTitle,
        date: aDate,
      }));
      openViewer(photos, 0);
    },
    [eventDate, eventLabel, isEn, isHi, openViewer]
  );

  const closeViewer = useCallback(() => {
    setViewerPhotos(null);
    setViewerIdx(0);
    if (eventParam) {
      router.push("/gallery", { scroll: false });
    }
  }, [eventParam, router]);

  const nextPhoto = useCallback(() => {
    setViewerPhotos((curr) => {
      if (!curr || curr.length <= 1) return curr;
      hapticSelect();
      setViewerIdx((i) => (i + 1) % curr.length);
      return curr;
    });
  }, []);

  const prevPhoto = useCallback(() => {
    setViewerPhotos((curr) => {
      if (!curr || curr.length <= 1) return curr;
      hapticSelect();
      setViewerIdx((i) => (i - 1 + curr.length) % curr.length);
      return curr;
    });
  }, []);

  useEffect(() => {
    if (tabParam === "facebook") setActiveTab("facebook");
    else if (tabParam === "albums") setActiveTab("albums");
    else if (tabParam === "all") setActiveTab("all");
  }, [tabParam]);

  useEffect(() => {
    if (!eventParam) return;
    const found = LIBRARY_EVENTS.find(
      (e) => e.id === eventParam || e.slug === eventParam
    );
    if (found) {
      setActiveTab("albums");
      openAlbum(found);
    }
  }, [eventParam, openAlbum]);

  // Keyboard shortcuts + body scroll lock while viewer is open
  useEffect(() => {
    if (!viewerPhotos) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowRight") nextPhoto();
      if (e.key === "ArrowLeft") prevPhoto();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [viewerPhotos, closeViewer, nextPhoto, prevPhoto]);

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) nextPhoto();
    else prevPhoto();
  };

  const photoCountLabel = (n: number) =>
    isEn
      ? `${n} ${n === 1 ? "photo" : "photos"}`
      : isHi
        ? `${n} चित्र`
        : `${n} छायाचित्रे`;

  const currentPhoto = viewerPhotos ? viewerPhotos[viewerIdx] : null;

  return (
    <div className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]">
      {/* Simple, fast header (NDL-style clarity, zero bloat) */}
      <header className="section max-w-6xl pb-6 pt-10 sm:pb-8 sm:pt-14">
        <div className="flex flex-col gap-5 border-b border-[#E2D6C1] pb-5 dark:border-[#2C1E23] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className={`${headingFont} text-3xl font-bold leading-[1.2] text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl`}
            >
              {t("छायाचित्र दालन", "चित्र दीर्घा", "Photo Gallery")}
            </h1>
            <p className="mt-1.5 text-sm text-[#5C4E42] dark:text-[#C4B4A6]">
              {t(
                "कोणतेही छायाचित्र पाहण्यासाठी थेट क्लिक करा.",
                "किसी भी चित्र को देखने के लिए सीधे क्लिक करें।",
                "Click any photo to open the full-screen viewer."
              )}
            </p>
          </div>

          {/* Crisp underline tabs */}
          <nav
            role="tablist"
            aria-label={t("दालन विभाग", "दीर्घा अनुभाग", "Gallery sections")}
            className="flex shrink-0 items-center gap-6"
          >
            {[
              {
                id: "all" as const,
                label: t(
                  `सर्व छायाचित्रे (${allPhotos.length})`,
                  `सभी चित्र (${allPhotos.length})`,
                  `All Photos (${allPhotos.length})`
                ),
              },
              {
                id: "albums" as const,
                label: t(
                  `आल्बम्स (${LIBRARY_EVENTS.length})`,
                  `एल्बम (${LIBRARY_EVENTS.length})`,
                  `Albums (${LIBRARY_EVENTS.length})`
                ),
              },
              {
                id: "facebook" as const,
                label: t("फेसबुक", "फेसबुक", "Facebook"),
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    hapticSelect();
                    setActiveTab(tab.id);
                  }}
                  className={`cursor-pointer border-b-2 pb-1.5 text-sm font-bold transition-colors ${
                    active
                      ? "border-[#800020] text-[#800020] dark:border-[#E5B869] dark:text-[#E5B869]"
                      : "border-transparent text-[#6B5D51] hover:text-[#1E1915] dark:text-[#B8A699] dark:hover:text-[#FAF2E8]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="section max-w-6xl pb-20">
        {activeTab === "all" && (
          <ul
            role="list"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
          >
            {allPhotos.map((photo, index) => (
              <li key={photo.id}>
                <button
                  type="button"
                  onClick={() => openViewer(allPhotos, index)}
                  aria-label={photo.caption}
                  className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-lg bg-[#EAE0CE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#800020] dark:bg-[#1E1418] dark:focus-visible:outline-[#E5B869]"
                >
                  <Image
                    src={photo.url}
                    alt={photo.caption}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    placeholder="blur"
                    blurDataURL={BLUR_PLACEHOLDER}
                    priority={index < 4}
                  />
                </button>
              </li>
            ))}
          </ul>
        )}

        {activeTab === "albums" && (
          <ul
            role="list"
            className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
          >
            {LIBRARY_EVENTS.map((event) => {
              const title = eventLabel(event);
              const date = eventDate(event);
              return (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => openAlbum(event)}
                    className="group flex w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#800020] dark:focus-visible:outline-[#E5B869]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#EAE0CE] dark:bg-[#1E1418]">
                      <Image
                        src={event.coverImage}
                        alt={title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                        placeholder="blur"
                        blurDataURL={BLUR_PLACEHOLDER}
                      />
                    </div>
                    <h2
                      className={`${headingFont} mt-3 line-clamp-1 text-[17px] font-bold text-[#1E1915] transition-colors group-hover:text-[#800020] dark:text-[#FAF2E8] dark:group-hover:text-[#E5B869]`}
                    >
                      {title}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5D51] dark:text-[#B8A699]">
                      <FolderOpen className="h-3.5 w-3.5 text-[#800020] dark:text-[#E5B869]" aria-hidden="true" />
                      <span>{photoCountLabel(event.photos.length)}</span>
                      {date && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{date}</span>
                        </>
                      )}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {activeTab === "facebook" && <FacebookFeedSection />}
      </div>

      {/* Instant Full-Screen Photo Viewer (portaled to body so navbar/page NEVER bleed through) */}
      {viewerPhotos &&
        currentPhoto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={currentPhoto.caption}
            className="fixed inset-0 z-[9999] flex h-dvh w-screen flex-col bg-[#110D0C] text-[#FAF2E8]"
            onClick={closeViewer}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {/* Top bar — clean spacing, always-visible Close button */}
            <div
              className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3.5 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug text-[#FAF2E8] sm:text-[15px] truncate">
                  {currentPhoto.caption}
                </p>
                <p className="mt-0.5 text-xs font-medium tabular-nums text-[#C9B6A2]">
                  {viewerIdx + 1} / {viewerPhotos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={closeViewer}
                aria-label={t("बंद करा", "बंद करें", "Close viewer")}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Center image area — generous framing so photo never slams against bars */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-16 sm:py-6">
              <img
                src={currentPhoto.url}
                alt={currentPhoto.caption}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full max-w-full select-none rounded-md object-contain shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
              />

              {viewerPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      prevPhoto();
                    }}
                    aria-label={t("मागील छायाचित्र", "पिछला चित्र", "Previous photo")}
                    className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#1B1412]/90 text-white transition-colors hover:bg-white/20 sm:left-5"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextPhoto();
                    }}
                    aria-label={t("पुढील छायाचित्र", "अगला चित्र", "Next photo")}
                    className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#1B1412]/90 text-white transition-colors hover:bg-white/20 sm:right-5"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom filmstrip thumbnails */}
            {viewerPhotos.length > 1 && (
              <div
                className="no-scrollbar flex shrink-0 items-center justify-start gap-2 overflow-x-auto border-t border-white/10 px-4 py-3 sm:justify-center sm:px-6"
                onClick={(e) => e.stopPropagation()}
              >
                {viewerPhotos.map((p, idx) => {
                  const active = idx === viewerIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        hapticSelect();
                        setViewerIdx(idx);
                      }}
                      aria-label={`${idx + 1}: ${p.caption}`}
                      className={`relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded transition-all sm:h-13 sm:w-[74px] ${
                        active
                          ? "opacity-100 ring-2 ring-[#E5B869]"
                          : "opacity-45 hover:opacity-85"
                      }`}
                    >
                      <img
                        src={p.url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

export default function GalleryPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="min-h-screen">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-[#FAF6EE] text-sm font-semibold text-[#800020] dark:bg-[#120B0D] dark:text-[#E5B869]">
              <BobbingDots size="lg" className="text-[#800020] dark:text-[#E5B869]" />
              <span>छायाचित्र दालन लोड होत आहे...</span>
            </div>
          }
        >
          <GalleryContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
