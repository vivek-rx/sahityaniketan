"use client";

import React from "react";
import { Footer as BaseFooter } from "@/components/ui/footer";
import { useLanguage } from "@/context/language-context";
import { YEARS_OF_SERVICE_MR } from "@/lib/site";

/**
 * Full-bleed heritage footer aligned with the Literary Spotlight banner.
 * Strictly single-language across Marathi, Hindi, and English.
 */
export function Footer() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const isHi = language === "hi";

  const usefulLinks = [
    { label: isEn ? "Home" : isHi ? "मुख्य पृष्ठ" : "मुख्यपृष्ठ", href: "/" },
    { label: isEn ? "Catalogue" : isHi ? "पुस्तक सूची" : "ग्रंथसूची", href: "/catalogue" },
    { label: isEn ? "Introduction" : isHi ? "परिचय" : "परिचय", href: "/history" },
    { label: isEn ? "Membership" : isHi ? "सदस्यता" : "सभासदत्व", href: "/membership" },
    { label: isEn ? "Contact Us" : isHi ? "संपर्क" : "संपर्क", href: "/contact" },
  ];

  return (
    <BaseFooter
      logoSrc="/images/logo.png"
      companyName={
        isEn
          ? "Sahitya Niketan Library"
          : isHi
          ? "साहित्य निकेतन पुस्तकालय"
          : "साहित्य निकेतन ग्रंथालय"
      }
      description={
        isEn
          ? "A Govt. of Maharashtra Grade 'A' public library in Ambajogai, established on 1 August 1945. We preserve 39,953+ printed volumes, rare Modi and Sanskrit manuscripts, and a free reading room for every generation."
          : isHi
          ? "महाराष्ट्र शासन वर्ग 'अ' मान्यताप्राप्त सार्वजनिक पुस्तकालय, अंबाजोगाई (स्थापना: १ अगस्त १९४५)। ३९,९५३+ मुद्रित पुस्तकें, दुर्लभ मोडी एवं संस्कृत पांडुलिपियाँ तथा सभी के लिए खुला वाचन कक्ष।"
          : `महाराष्ट्र शासन वर्ग 'अ' मान्यताप्राप्त सार्वजनिक ग्रंथालय, अंबाजोगाई (स्थापना: १ ऑगस्ट १९४५). ${YEARS_OF_SERVICE_MR}+ वर्षांची ज्ञानसेवा — ३९,९५३+ मुद्रित ग्रंथ, दुर्मीळ मोडी व संस्कृत हस्तलिखिते आणि सर्वांसाठी खुला वाचन कक्ष.`
      }
      usefulLinks={usefulLinks}
      strings={
        isEn
          ? {
              linksTitle: "Explore",
              socialTitle: "Connect",
              addressLabel: "Mandai Bazar Road, Ambajogai, Beed — 431517",
              estLabel: "Established 1 August 1945",
              privacyLink: "Privacy Policy",
              copyright: "Sahitya Niketan Library, Ambajogai. All rights reserved.",
              termsLink: "Terms of Use",
              grievanceLink: "Grievance Contact",
              memberCta: "Become a Member",
              catalogueCta: "Browse Catalogue",
            }
          : isHi
          ? {
              linksTitle: "उपयोगी लिंक",
              socialTitle: "संपर्क व माध्यम",
              addressLabel: "मंडई बाजार रोड, अंबाजोगाई, जिला बीड — ४३१५१७",
              estLabel: "स्थापना १ अगस्त १९४५",
              privacyLink: "गोपनीयता नीति",
              copyright: "साहित्य निकेतन सार्वजनिक पुस्तकालय, अंबाजोगाई। सर्वाधिकार सुरक्षित।",
              termsLink: "उपयोग की शर्तें",
              grievanceLink: "शिकायत संपर्क",
              memberCta: "सदस्य बनें",
              catalogueCta: "पुस्तक सूची देखें",
            }
          : {
              linksTitle: "उपयुक्त दुवे",
              socialTitle: "जोडून घ्या",
              addressLabel: "मंडई बाजार रोड, अंबाजोगाई, जि. बीड — ४३१५१७",
              estLabel: "स्थापना १ ऑगस्ट १९४५",
              privacyLink: "गोपनीयता धोरण",
              copyright: "साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई. सर्व हक्क राखीव.",
              termsLink: "वापरण्याच्या अटी",
              grievanceLink: "तक्रार संपर्क",
              memberCta: "सभासद व्हा",
              catalogueCta: "ग्रंथसूची पहा",
            }
      }
    />
  );
}

export default Footer;
