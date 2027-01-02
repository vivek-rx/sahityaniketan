"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Navbar, Footer, PageHeader } from "@/components/layout";
import { InspiringJourneySection } from "@/components/history/inspiring-journey-section";
import { ScrollTimeline } from "@/components/history/scroll-timeline";
import { useLanguage } from "@/context/language-context";

/** Subtle, quiet open-book heritage watermark (inspired by classic print ornaments). */
function BookWatermark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 160"
      fill="none"
      className={className}
    >
      <path
        d="M120 34C96 18 58 14 20 24v106c38-10 76-6 100 10 24-16 62-20 100-10V24c-38-10-76-6-100 10Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M120 34v106" stroke="currentColor" strokeWidth="2.5" />
      <path d="M40 50c24-4 46-2 64 8M40 72c24-4 46-2 64 8M40 94c24-4 46-2 64 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M200 50c-24-4-46-2-64 8M200 72c-24-4-46-2-64 8M200 94c-24-4-46-2-64 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function HistoryPage() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";

  const storyRows = [
    {
      title: t("आमची गोष्ट", "हमारी कहानी", "Our Story"),
      body: t(
        "हैदराबाद संस्थानातील पारतंत्र्याच्या काळात, १ ऑगस्ट १९४५ रोजी लोकमान्य टिळक पुण्यतिथीला अंबाजोगाईतील ध्येयवादी तरुणांनी व विचारवंतांनी साहित्य निकेतनची स्थापना केली. मराठी भाषा, संस्कृती आणि वाचन संस्कार जपणे हा त्यामागील मूळ हेतू होता. गेल्या आठ दशकांहून अधिक काळ ही संस्था अंबाजोगाईतील प्रत्येक पिढीसाठी ज्ञानाचे जिवंत केंद्र बनून राहिली आहे.",
        "हैदराबाद रियासत के कठिन दौर में, १ अगस्त १९४५ को लोकमान्य तिलक पुण्यतिथि पर अंबाजोगाई के समर्पित युवाओं और विचारकों ने साहित्य निकेतन की स्थापना की। इसका मूल उद्देश्य मराठी भाषा, संस्कृति और पठन संस्कारों का संरक्षण था। आठ दशकों से अधिक समय से यह पुस्तकालय हर पीढ़ी के लिए ज्ञान का जीवंत केंद्र रहा है।",
        "Born on 1 August 1945 during the pre-liberation era of Hyderabad State, Sahitya Niketan was founded by young thinkers and freedom-minded citizens in Ambajogai. Their aim was simple yet vital: keep Marathi language, literature, and independent reading alive. For over eight decades, the library has remained a trusted gathering place for every generation."
      ),
      image: "/images/real/library_inauguration_plaque.webp",
      alt: t(
        "साहित्य निकेतन नुतन इमारत उद्घाटन शिलालेख, ६ ऑगस्ट १९९७",
        "साहित्य निकेतन नवीन भवन उद्घाटन शिलालेख, ६ अगस्त १९९७",
        "Sahitya Niketan new building inauguration plaque, 6 August 1997"
      ),
      reverse: false,
    },
    {
      title: t("आमचे ध्येय", "हमारा उद्देश्य", "Our Mission"),
      body: t(
        "प्रत्येक नागरिक, विद्यार्थी आणि अभ्यासकाला उत्तम पुस्तके आणि शांत वाचन कक्षाची सहज उपलब्धता मिळावी हे आमचे ध्येय आहे. महाराष्ट्र शासनाचा सर्वोच्च 'वर्ग अ' दर्जा प्राप्त असलेल्या या ग्रंथालयात आज ३९,९५३ पेक्षा जास्त मुद्रित ग्रंथ मराठी, हिंदी, संस्कृत आणि इंग्रजी भाषांत वाचकांसाठी उपलब्ध आहेत.",
        "हर नागरिक, विद्यार्थी और शोधार्थी को श्रेष्ठ पुस्तकें तथा शांत अध्ययन वातावरण सहज उपलब्ध हो, यही हमारा उद्देश्य है। महाराष्ट्र शासन द्वारा सर्वोच्च वर्ग 'अ' मान्यता प्राप्त इस पुस्तकालय में आज ३९,९५३ से अधिक मुद्रित ग्रंथ मराठी, हिंदी, संस्कृत और अंग्रेजी भाषाओं में उपलब्ध हैं।",
        "Our mission is straightforward: make quality books and a calm reading space accessible to every citizen, student, and scholar. Recognized with Grade 'A' status by the Government of Maharashtra, the library houses over 39,953 printed volumes across Marathi, Hindi, Sanskrit, and English."
      ),
      image: "/images/real/library_cupboards.webp",
      alt: t(
        "साहित्य निकेतन ग्रंथालयातील मुख्य ग्रंथ कपाटे",
        "साहित्य निकेतन पुस्तकालय की मुख्य पुस्तक अलमारियाँ",
        "Main wooden book stacks inside Sahitya Niketan Library"
      ),
      reverse: true,
    },
    {
      title: t("आमचा वारसा", "हमारी विरासत", "Our Philosophy"),
      body: t(
        "ग्रंथालय म्हणजे केवळ पुस्तकांची खोली नाही, तर समाजाची जिवंत स्मृती असते. आम्ही दुर्मीळ ऐतिहासिक संदर्भ ग्रंथ व हस्तलिखिते जपण्यासोबतच आजच्या विद्यार्थ्यांसाठी २००+ आसनांची शांत वातानुकूलित अभ्यासिका, वार्षिक व्याख्यानमाला आणि बालवाचनालय सातत्याने चालवतो.",
        "पुस्तकालय केवल पुस्तकों का संग्रह नहीं, बल्कि समाज की जीवंत स्मृति है। दुर्लभ ऐतिहासिक संदर्भ ग्रंथों और पांडुलिपियों के संरक्षण के साथ हम आज के विद्यार्थियों के लिए २००+ सीटों का शांत वातानुकूलित अध्ययन कक्ष, वार्षिक व्याख्यानमाला और बाल पठन विभाग निरंतर चलाते हैं।",
        "We believe a library is more than a room of shelves — it is a community's living memory. Alongside rare historical references and archival works, we maintain a quiet 200+ seat air-conditioned study hall for today's students, host annual lectures, and nurture young readers across Ambajogai."
      ),
      image: "/images/real/library_vintage_books.webp",
      alt: t(
        "साहित्य निकेतन दुर्मीळ व ऐतिहासिक ग्रंथसंग्रह",
        "साहित्य निकेतन दुर्लभ एवं ऐतिहासिक पुस्तक संग्रह",
        "Rare vintage books preserved in Sahitya Niketan Library"
      ),
      reverse: false,
    },
  ];

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors selection:bg-[#800020] selection:text-white dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        {/* 1. PAGE BANNER HEADER */}
        <PageHeader
          title={t(
            "परिचय — साहित्य निकेतन ग्रंथालय",
            "परिचय — साहित्य निकेतन ग्रंथालय",
            "Introduction — Sahitya Niketan"
          )}
          subtitle={t(
            "हैदराबाद मुक्ती संग्रामाच्या काळात १ ऑगस्ट १९४५ रोजी स्थापन झालेले हे ग्रंथालय आज ३९,९५३ मुद्रित ग्रंथांचे व १२ व्या शतकातील दुर्मीळ हस्तलिखितांचे अधिकृत केंद्र आहे.",
            "हैदराबाद मुक्ति संग्राम के काल में १ अगस्त १९४५ को स्थापित यह पुस्तकालय आज ३९,९५३ मुद्रित ग्रंथों और १२वीं शताब्दी की दुर्लभ पांडुलिपियों का आधिकारिक केंद्र है।",
            "Founded on 1 August 1945 during the Hyderabad liberation movement, preserving 39,953 volumes and 12th-century rare manuscripts."
          )}
          categoryBadge={t("परिचय", "परिचय", "Introduction")}
          backgroundImage="/images/real/library_signboard.png"
        >
          <a
            href="#inspiring-journey"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5B869]/35 bg-[#2A060C]/50 px-4 py-2 text-xs font-semibold text-[#F4D98C] backdrop-blur-sm transition-colors hover:bg-[#E5B869] hover:text-[#3A040B]"
          >
            {t("आमचा प्रेरणादायी प्रवास (मूळ दस्तऐवज)", "प्रेरणादायी यात्रा (मूल दस्तावेज़)", "Founding Chronicle (Original)")}
          </a>
          <a
            href="#timeline"
            className="inline-flex items-center gap-2 rounded-full border border-[#FAF2E8]/20 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#F5EBDD] backdrop-blur-sm transition-colors hover:border-[#E5B869] hover:text-[#E5B869]"
          >
            {t("ऐतिहासिक कालक्रम", "ऐतिहासिक कालक्रम", "Chronological Timeline")}
          </a>
        </PageHeader>

        {/* 2. CALM, ALL-AGES ALTERNATING STORY SECTION (Our Story / Mission / Philosophy) */}
        <section className="relative overflow-hidden border-b border-[#E7DEC9] bg-[#FAF6EE] py-14 dark:border-[#2C1E23] dark:bg-[#120B0D] sm:py-20 lg:py-24">
          {/* Very faint literary watermarks in outer corners */}
          <BookWatermark className="pointer-events-none absolute -right-12 top-16 h-64 w-64 text-[#C5A059] opacity-[0.06] dark:opacity-[0.04]" />
          <BookWatermark className="pointer-events-none absolute -left-14 bottom-24 h-72 w-72 text-[#800020] opacity-[0.045] dark:opacity-[0.05]" />

          <div className="section relative z-10 max-w-5xl space-y-14 sm:space-y-20">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className={`${headingFont} text-3xl font-bold leading-tight text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl`}>
                {t("आमच्याविषयी", "हमारे बारे में", "About Us")}
              </h2>
              <div className="mt-3 h-[3px] w-14 rounded-full bg-[#800020] dark:bg-[#E5B869]" />
            </motion.div>

            {storyRows.map((row) => (
              <motion.div
                key={row.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12"
              >
                {/* Text Block */}
                <div className={row.reverse ? "md:col-span-6 md:order-2" : "md:col-span-6"}>
                  <h3 className={`${headingFont} text-2xl font-bold text-[#1E1915] dark:text-[#FAF2E8] sm:text-[28px]`}>
                    {row.title}
                  </h3>
                  <p className="mt-4 max-w-[54ch] text-[15.5px] leading-[1.85] text-[#3B3027] dark:text-[#E2D6C8] sm:text-[17px]">
                    {row.body}
                  </p>
                </div>

                {/* Clean Real Photograph (zero overlays, natural 4:3 frame) */}
                <div className={row.reverse ? "md:col-span-6 md:order-1" : "md:col-span-6"}>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E5DAC6] bg-[#EFE8DA] shadow-[0_14px_34px_-18px_rgba(45,20,12,0.3)] dark:border-[#332228] dark:bg-[#1C1216]">
                    <Image
                      src={row.image}
                      alt={row.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 480px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 3. ORIGINAL ARCHIVAL DOCUMENT */}
        <div id="inspiring-journey" className="scroll-mt-16">
          <InspiringJourneySection />
        </div>

        {/* 4. SCROLL-DRIVEN TIMELINE (1945 to Today) */}
        <section
          id="timeline"
          className="border-y border-[#E5DDD0] bg-[#F3ECE3]/80 px-4 py-14 dark:border-[#332228] dark:bg-[#160E11] sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-5xl space-y-10">
            <div className="mx-auto max-w-2xl space-y-2 text-center">
              <h2 className={`${headingFont} text-2xl font-bold leading-tight text-[#1E1915] dark:text-[#FAF2E8] sm:text-4xl`}>
                {t("१९४५ ते आज: ग्रंथालय कालक्रम", "१९४५ से आज तक: ग्रंथालय कालक्रम", "1945 to Today: Library Chronicle")}
              </h2>
              <p className="text-xs text-[#5C4E42] dark:text-stone-300 sm:text-sm">
                {t(
                  "प्रत्येक दशकातील ऐतिहासिक टप्पे, शासकीय वर्ग 'अ' मान्यता आणि ग्रंथालयाचा विस्तार.",
                  "प्रत्येक दशक के ऐतिहासिक पड़ाव, शासकीय वर्ग 'अ' मान्यता और ग्रंथालय का विस्तार।",
                  "Historical milestones of each decade, Government Grade 'A' recognition, and the library's growth."
                )}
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
