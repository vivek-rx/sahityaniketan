"use client";

import React from "react";
import Link from "next/link";
import { Navbar, Footer, PageHeader } from "@/components/layout";
import { InspiringJourneySection } from "@/components/history/inspiring-journey-section";
import { ScrollTimeline } from "@/components/history/scroll-timeline";
import { 
  History, 
  BookOpen, 
  Sparkles, 
  Mic, 
  Layers, 
  Users, 
  Clock, 
  MapPin, 
  Compass,
  Award
} from "lucide-react";
import { useLanguage } from "@/context/language-context";

export default function HistoryPage() {
  const { language } = useLanguage();

  return (
    <>
      <Navbar />
      <main id="main-content" className="bg-[#FAF8F5] dark:bg-[#120B0D] text-stone-900 dark:text-[#FAF2E8] min-h-screen transition-colors font-marathi-body selection:bg-[#800020] selection:text-white">
        {/* =================================================================
            1. PAGE BANNER HEADER (Authentic Marathi Archives Background)
           ================================================================= */}
        <PageHeader
          title={
            language === "en"
              ? "Sahitya Niketan: Historical Journey"
              : language === "hi"
                ? "साहित्य निकेतन ग्रंथालय: ऐतिहासिक यात्रा"
                : "साहित्य निकेतन ग्रंथालय: ऐतिहासिक वाटचाल"
          }
          subtitle={
            language === "en"
              ? "Founded on 1 August 1945 during the Hyderabad liberation movement, preserving 39,953 volumes and 12th-century rare manuscripts."
              : language === "hi"
                ? "हैदराबाद मुक्ति संग्राम के काल में १ अगस्त १९४५ को स्थापित यह पुस्तकालय आज ३९,९५३ मुद्रित ग्रंथों और १२वीं शताब्दी की दुर्लभ पाण्डुलिपियों का आधिकारिक केंद्र है।"
                : "हैदराबाद मुक्ती संग्रामाच्या काळात १ ऑगस्ट १९४५ रोजी स्थापन झालेले हे ग्रंथालय आज ३९,९५३ मुद्रित ग्रंथांचे व १२ व्या शतकातील दुर्मीळ हस्तलिखितांचे अधिकृत केंद्र आहे."
          }
          categoryBadge={
            language === "en" ? "Heritage & Chronicle" : language === "hi" ? "विरासत एवं इतिहास" : "वारसा व इतिहास"
          }
          backgroundImage="/images/real/library_signboard.png"
        >
          <a
            href="#inspiring-journey"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5B869]/35 bg-[#2A060C]/50 px-4 py-2 text-xs font-semibold text-[#F4D98C] backdrop-blur-sm transition-colors hover:bg-[#E5B869] hover:text-[#3A040B]"
          >
            {language === "en" ? "Founding Chronicle (Original)" : language === "hi" ? "प्रेरणादायी यात्रा (मूल दस्तावेज़)" : "आमचा प्रेरणादायी प्रवास (मूळ दस्तऐवज)"}
          </a>
          <a
            href="#timeline"
            className="inline-flex items-center gap-2 rounded-full border border-[#FAF2E8]/20 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#F5EBDD] backdrop-blur-sm transition-colors hover:border-[#E5B869] hover:text-[#E5B869]"
          >
            {language === "en" ? "Chronological Timeline" : language === "hi" ? "ऐतिहासिक कालक्रम" : "ऐतिहासिक कालक्रम"}
          </a>
        </PageHeader>

        {/* =================================================================
            2. SECTION: आमचा प्रेरणादायी प्रवास: साहित्य निकेतन, अंबाजोगाई (ORIGINAL DOCUMENT)
           ================================================================= */}
        <div id="inspiring-journey" className="scroll-mt-16">
          <InspiringJourneySection />
        </div>

        {/* =================================================================
            2. SECTION: SCROLL-DRIVEN TIMELINE (Decade Markers & Ken Burns)
           ================================================================= */}
        <section id="timeline" className="py-14 sm:py-20 px-4 sm:px-6 bg-[#F3ECE3]/80 dark:bg-[#160E11] border-y border-[#E5DDD0] dark:border-[#332228]">
          <div className="max-w-5xl mx-auto space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-4xl font-extrabold font-marathi-heading text-stone-900 dark:text-white">
                {language === "en"
                  ? "1945 to Today: Library Chronicle"
                  : language === "hi"
                    ? "१९४५ से आज तक: ग्रंथालय कालक्रम"
                    : "१९४५ ते आज: ग्रंथालय कालक्रम"}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300">
                {language === "en"
                  ? "Historical milestones of each decade, Government Grade 'A' recognition, and the library's growth."
                  : language === "hi"
                    ? "प्रत्येक दशक के ऐतिहासिक पड़ाव, शासकीय वर्ग 'अ' मान्यता और ग्रंथालय का विस्तार."
                    : "प्रत्येक दशकातील ऐतिहासिक टप्पे, शासकीय वर्ग 'अ' मान्यता आणि ग्रंथालयाचा विस्तार."}
              </p>
            </div>

            <ScrollTimeline />
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
