"use client";

import React, { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Calendar,
  MapPin,
  BookOpen,
  Award,
  Video,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { BLUR_PLACEHOLDER } from "@/lib/image-utils";
import { getCarouselSlides } from "@/lib/actions/carousel";
import { OptimizedVideoPlayer } from "@/components/ui/optimized-video-player";

interface CarouselSlide {
  id: string;
  type: "photo" | "video";
  title: string;
  titleMarathi: string;
  titleHindi?: string;
  subtitle: string;
  subtitleMarathi: string;
  subtitleHindi?: string;
  date: string;
  dateEn?: string;
  location: string;
  locationEn?: string;
  image: string;
  youtubeId?: string;
  tagMarathi: string;
  tagHindi: string;
  tagEn: string;
  tagBg: string;
  buttonText?: string;
  buttonTextEn?: string;
  buttonTextHi?: string;
  buttonLink?: string;
}

function extractYoutubeId(url: string) {
  if (!url) return undefined;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : undefined;
}

const DEFAULT_HERO_SLIDES: CarouselSlide[] = [
  {
    id: "default-slide-1",
    type: "photo",
    title: "Sahitya Niketan Library, Ambajogai",
    titleMarathi: "साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई",
    titleHindi: "साहित्य निकेतन सार्वजनिक ग्रन्थालय, अंबाजोगाई",
    subtitle: "Government recognized Class 'A' Library founded on 1 August 1945.",
    subtitleMarathi: "महाराष्ट्र शासन वर्ग 'अ' मान्यताप्राप्त सार्वजनिक ग्रंथालय • स्थापना: १ ऑगस्ट १९४५",
    subtitleHindi: "महाराष्ट्र शासन वर्ग 'अ' मान्यता प्राप्त सार्वजनिक पुस्तकालय • स्थापना: १ अगस्त १९४५",
    date: "१ ऑगस्ट १९४५ पासून अविरत",
    dateEn: "Serving since 1 August 1945",
    location: "अंबाजोगाई, जि. बीड (महाराष्ट्र)",
    locationEn: "Ambajogai, Dist. Beed (Maharashtra)",
    image: "/images/real/library_signboard.webp",
    tagMarathi: "स्थापना व वारसा",
    tagHindi: "स्थापना एवं धरोहर",
    tagEn: "Heritage Foundation",
    tagBg: "bg-[#800020]",
    buttonText: "इतिहास पहा",
    buttonTextHi: "इतिहास देखें",
    buttonTextEn: "Explore History",
    buttonLink: "/history",
  },
  {
    id: "default-slide-2",
    type: "photo",
    title: "12th Century Ancient Manuscripts & Modi Script Archives",
    titleMarathi: "१२ व्या शतकातील दुर्मीळ हस्तलिखिते व मोडी सनदा",
    titleHindi: "१२वीं सदी की दुर्लभ पाण्डुलिपियां एवं मोडी सनदें",
    subtitle: "Conserving Adikavi Mukundraj's Vivekasindhu and Saint Dasopant's sacred writings.",
    subtitleMarathi: "आद्यकवी मुकुंदराजकृत 'विवेकसिंधू' आणि संत दासोपंतांच्या प्राचीन हस्तलिखितांचे शास्त्रोक्त जतन.",
    subtitleHindi: "आद्यकवि मुकुंदराज कृत 'विवेकसिंधु' और सन्त दासोपंत की पाण्डुलिपियों का संरक्षण।",
    date: "१२ व्या शतकापासूनचा ठेवा",
    dateEn: "Treasures from 12th Century",
    location: "दुर्मीळ ग्रंथ दालन, कप्पा क्र. १",
    locationEn: "Rare Manuscript Wing, Shelf No. 1",
    image: "/images/real/library_cupboards.webp",
    tagMarathi: "दुर्मीळ दस्तऐवज",
    tagHindi: "दुर्लभ पाण्डुलिपियां",
    tagEn: "Rare Archives",
    tagBg: "bg-[#BF4B1A]",
    buttonText: "हस्तलिखिते पहा",
    buttonTextHi: "पाण्डुलिपियां देखें",
    buttonTextEn: "View Manuscripts",
    buttonLink: "/catalogue?category=manuscripts",
  },
  {
    id: "default-slide-3",
    type: "photo",
    title: "39,953+ Registered Printed Volumes & Multilingual Stacks",
    titleMarathi: "३९,९५३+ मुद्रित ग्रंथसंपदा व बहुभाषिक संदर्भ दालन",
    titleHindi: "३९,९५३+ मुद्रित ग्रन्थ संग्रह एवं बहुभाषी संदर्भ कक्ष",
    subtitle: "Invaluable treasures across Marathi, Sanskrit, Hindi, and English literature.",
    subtitleMarathi: "मराठी, संस्कृत, हिंदी व इंग्रजी भाषेतील समृद्ध ग्रंथसंग्रह आणि संदर्भ दालन.",
    subtitleHindi: "मराठी, संस्कृत, हिन्दी और अंग्रेजी भाषा का समृद्ध ग्रन्थ संग्रह।",
    date: "अद्ययावत ग्रंथसंग्रह",
    dateEn: "Continuously Updated Catalogue",
    location: "मुख्य ग्रंथालय वास्तू, मंडई बाजार रोड",
    locationEn: "Main Library Building, Mandai Bazar Road",
    image: "/images/real/marathi_books_display.png",
    tagMarathi: "ग्रंथसंपदा",
    tagHindi: "ग्रन्थ धरोहर",
    tagEn: "Book Treasures",
    tagBg: "bg-[#800020]",
    buttonText: "ग्रंथसूची शोधा",
    buttonTextHi: "ग्रन्थ सूची खोजें",
    buttonTextEn: "Search Catalogue",
    buttonLink: "/catalogue",
  },
  {
    id: "default-slide-4",
    type: "photo",
    title: "Air-Conditioned Competitive Exam Study Sanctuary",
    titleMarathi: "वातानुकूलित अभ्यासिका व स्पर्धा परीक्षा वाचन दालन",
    titleHindi: "वातानुकूलित अध्ययन कक्ष एवं प्रतियोगी परीक्षा वाचनालय",
    subtitle: "200+ seating quiet sanctuary for civil service and competitive exam aspirants.",
    subtitleMarathi: "ग्रामीण भागातील विद्यार्थ्यांसाठी २००+ आसनक्षमतेची शांत, वातानुकूलित अभ्यासिका.",
    subtitleHindi: "ग्रामीण विद्यार्थियों हेतु २००+ सीट क्षमता युक्त शांत, वातानुकूलित अध्ययन कक्ष।",
    date: "दैनिक सकाळी ७ ते रात्री १०",
    dateEn: "Daily 7:00 AM to 10:00 PM",
    location: "अभ्यासिका संकुल, मंडई बाजार रोड",
    locationEn: "Study Hall Complex, Mandai Bazar Road",
    image: "/images/real/library_window.webp",
    tagMarathi: "अभ्यासिका दालन",
    tagHindi: "अध्ययन कक्ष",
    tagEn: "Study Sanctuary",
    tagBg: "bg-[#BF4B1A]",
    buttonText: "सभासद व्हा",
    buttonTextHi: "सदस्य बनें",
    buttonTextEn: "Apply Membership",
    buttonLink: "/membership",
  },
];

export function HeroCarousel() {
  const { language } = useLanguage();
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [slides, setSlides] = useState<CarouselSlide[]>(DEFAULT_HERO_SLIDES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDynamicSlides() {
      try {
        const dbSlides = await getCarouselSlides(true);
        if (dbSlides && dbSlides.length > 0) {
          const mapped: CarouselSlide[] = dbSlides.map((s: any, idx: number) => {
            const isVideo = !!(s.button_link?.includes("youtube") || s.button_link?.includes("vimeo") || s.image_url?.includes("youtube") || s.image_url?.includes("youtu.be"));
            const ytId = extractYoutubeId(s.button_link || s.image_url || "");

            // Filter out random unsplash placeholders
            let slideImageUrl = s.image_url;
            if (!slideImageUrl || slideImageUrl.includes("unsplash") || slideImageUrl.includes("/events/")) {
              slideImageUrl = idx % 2 === 0 ? "/images/real/library_signboard.png" : "/images/real/library_cupboards.png";
            }
            if (s.image_url && extractYoutubeId(s.image_url)) {
              slideImageUrl = `https://img.youtube.com/vi/${extractYoutubeId(s.image_url)}/hqdefault.jpg`;
            }

            return {
              id: s.id || `db-slide-${idx}`,
              type: (isVideo || ytId) ? "video" : "photo",
              title: s.title,
              titleMarathi: s.title,
              titleHindi: s.title,
              subtitle: s.subtitle || "",
              subtitleMarathi: s.subtitle || "",
              subtitleHindi: s.subtitle || "",
              date: "साहित्य निकेतन ग्रंथालय",
              dateEn: "Sahitya Niketan Library",
              location: "अंबाजोगाई",
              locationEn: "Ambajogai",
              image: slideImageUrl,
              youtubeId: ytId || (isVideo ? "vB39xHj_Rmg" : undefined),
              tagMarathi: s.button_text || (isVideo ? "माहितीपट" : "विशेष सोहळा"),
              tagHindi: s.button_text || (isVideo ? "वृत्तचित्र" : "विशेष आयोजन"),
              tagEn: s.button_text || (isVideo ? "Documentary" : "Special Event"),
              tagBg: idx % 2 === 0 ? "bg-[#800020]" : "bg-[#BF4B1A]",
              buttonText: s.button_text,
              buttonLink: s.button_link || "/events",
            };
          });
          setSlides(mapped);
        } else {
          setSlides(DEFAULT_HERO_SLIDES);
        }
      } catch (err) {
        console.error("Failed to fetch dynamic carousel slides:", err);
        setSlides(DEFAULT_HERO_SLIDES);
      } finally {
        setLoading(false);
      }
    }
    fetchDynamicSlides();
  }, []);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      duration: 35,
      align: "start",
      skipSnaps: false,
    },
    [Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
  }, [emblaApi, onSelect]);

  if (slides.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-transparent py-5 sm:py-7 font-marathi-body transition-colors">
      <div className="section">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
          <div className="flex items-center gap-3">
            <span className="hidden sm:block h-6 w-1.5 rounded-full bg-gradient-to-b from-[#800020] to-[#E5B869]" />
            <h2 className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#FAF2E8] font-marathi-heading">
              {language === "mr"
                ? "साहित्य निकेतनची झलक"
                : language === "hi"
                  ? "साहित्य निकेतन की झलक"
                  : "Inside Sahitya Niketan"}
            </h2>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Link
              href="/events"
              className="group inline-flex items-center gap-1 text-xs font-bold text-[#800020] dark:text-[#E5B869] hover:text-[#55000E] dark:hover:text-[#F4D98C] transition-colors font-marathi-body"
            >
              <span>
                {language === "mr"
                  ? "सर्व उपक्रम"
                  : language === "hi"
                    ? "सभी कार्यक्रम"
                    : "View All"}
              </span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Untitled UI Carousel Card Container */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E5DAC6] dark:border-[#2C1E23] shadow-sm bg-white dark:bg-[#1C1216]">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex transform-gpu will-change-transform">
              {slides.map((slide, idx) => {
                const tagText = language === "mr" ? slide.tagMarathi : language === "hi" ? slide.tagHindi || slide.tagMarathi : slide.tagEn || slide.tagMarathi;
                const titleText = language === "mr" ? slide.titleMarathi : language === "hi" ? slide.titleHindi || slide.titleMarathi : slide.title;
                const subtitleText = language === "mr" ? slide.subtitleMarathi : language === "hi" ? slide.subtitleHindi || slide.subtitleMarathi : slide.subtitle;
                const dateText = language === "en" ? slide.dateEn || slide.date : slide.date;
                const locationText = language === "en" ? slide.locationEn || slide.location : slide.location;

                return (
                  <div
                    key={slide.id}
                    className="flex-[0_0_100%] min-w-0 relative min-h-[300px] sm:min-h-[380px] md:min-h-[420px] aspect-[16/10] sm:aspect-[21/9] md:aspect-[2.4/1]"
                  >
                    <Image
                      src={slide.image}
                      alt={titleText}
                      fill
                      sizes="100vw"
                      priority={idx === 0}
                      loading={idx === 0 ? "eager" : "lazy"}
                      placeholder="blur"
                      blurDataURL={BLUR_PLACEHOLDER}
                      className="object-cover object-center transform-gpu will-change-transform transition-transform duration-700"
                    />

                    {/* Legibility gradient — maroon-tinted, softer than pure black */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A0206]/95 via-[#2A050C]/45 to-transparent" />

                    {/* Slide Content Box */}
                    <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 md:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white z-10">
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: selectedIndex === idx ? 1 : 0, y: selectedIndex === idx ? 0 : 15 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="max-w-2xl space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-full bg-[#E5B869] px-3 py-0.5 text-[11px] font-bold text-[#3A040B] font-marathi-body shadow-xs"
                          >
                            {tagText}
                          </span>

                          <span className="flex items-center gap-1 text-[11px] text-[#EFE5D9] font-marathi-body bg-black/50 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/10">
                            <Calendar className="h-3 w-3 text-[#E5B869]" />
                            <span>{dateText}</span>
                          </span>

                          <span className="flex items-center gap-1 text-[11px] text-[#EFE5D9] font-marathi-body bg-black/50 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/10 hidden md:flex">
                            <MapPin className="h-3 w-3 text-[#F4D98C]" />
                            <span>{locationText}</span>
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#FFF9F0] leading-tight font-marathi-heading drop-shadow-md">
                          {titleText}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#EFE5D9] line-clamp-2 leading-relaxed font-marathi-body">
                          {subtitleText}
                        </p>
                      </motion.div>

                      {/* Untitled UI Style Action Buttons */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: selectedIndex === idx ? 1 : 0, scale: selectedIndex === idx ? 1 : 0.95 }}
                        transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                        className="shrink-0 flex items-center gap-2.5"
                      >
                        {slide.type === "video" ? (
                          <button
                            onClick={() =>
                              setActiveVideoUrl(
                                `https://www.youtube.com/embed/${slide.youtubeId || "D-ktRXhUL30"}?autoplay=1`
                              )
                            }
                            className="flex items-center gap-2 rounded-full bg-[#800020] hover:bg-[#66001A] text-white px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold shadow-md shadow-black/30 transition-all hover:scale-[1.03] active:scale-95 cursor-pointer font-marathi-body"
                          >
                            <Play className="h-3.5 w-3.5 fill-white" />
                            <span>
                              {language === "mr"
                                ? "माहितीपट पाहा"
                                : language === "hi"
                                  ? "वृत्तचित्र देखें"
                                  : "Watch Feature"}
                            </span>
                          </button>
                        ) : (
                          <Link
                            href={slide.buttonLink || "/events"}
                            className="flex items-center gap-2 rounded-full bg-[#800020] hover:bg-[#66001A] text-white px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold shadow-md shadow-black/30 transition-all hover:scale-[1.03] active:scale-95 cursor-pointer font-marathi-body"
                          >
                            <BookOpen className="h-3.5 w-3.5 text-white" />
                            <span>
                              {language === "en"
                                ? slide.buttonTextEn || "Read Story"
                                : language === "hi"
                                  ? slide.buttonTextHi || slide.buttonText || "विस्तृत जानकारी"
                                  : slide.buttonText || "सविस्तर माहिती"}
                            </span>
                          </Link>
                        )}
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Integrated controls — glass overlays over the image (no strip below) */}
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 flex items-center gap-2 rounded-full bg-black/35 backdrop-blur-md border border-white/15 px-3 py-1.5">
            <div className="flex items-center gap-1.5">
              {scrollSnaps.map((_, dot) => (
                <button
                  key={dot}
                  onClick={() => scrollTo(dot)}
                  className={`rounded-full transition-[transform,opacity] duration-300 cursor-pointer ${
                    selectedIndex === dot
                      ? "h-1.5 w-5 bg-[#800020]"
                      : "h-1.5 w-1.5 bg-white/40 hover:bg-white/70"
                  }`}
                  aria-label={`Go to slide ${dot + 1}`}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono text-white/70 tabular-nums border-l border-white/20 pl-2">
              0{selectedIndex + 1} / 0{scrollSnaps.length || 4}
            </span>
          </div>

          <button
            onClick={scrollPrev}
            className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-black/30 hover:bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-[transform,opacity] cursor-pointer active:scale-90"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-black/30 hover:bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-[transform,opacity] cursor-pointer active:scale-90"
            aria-label="Next Slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* YouTube / Adaptive Video Modal Player */}
      {activeVideoUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-[#3A2A2F]">
            <button
              onClick={() => setActiveVideoUrl(null)}
              className="absolute top-3 right-3 z-20 h-9 w-9 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center text-sm font-bold cursor-pointer"
            >
              ✕
            </button>
            <div className="relative aspect-video w-full">
              <OptimizedVideoPlayer
                videoUrl={activeVideoUrl}
                thumbnailUrl="/images/real/library_cupboards.png"
                title={language === "mr" ? "साहित्य निकेतन माहितीपट" : language === "hi" ? "साहित्य निकेतन वृत्तचित्र" : "Sahitya Niketan Documentary"}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
