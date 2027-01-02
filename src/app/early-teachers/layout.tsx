import type { ReactNode } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "प्रारंभीचे समर्पित शिक्षक (१९४५–१९५५)",
  description:
    "साहित्य निकेतन ग्रंथालयाच्या प्रारंभिक काळात निःस्वार्थ भावनेने राष्ट्रभाषा वर्ग व वाचनालय सांभाळणारे समर्पित शिक्षक.",
  path: "/early-teachers",
  image: "/images/real/library_vintage_books.webp",
  imageAlt: "साहित्य निकेतन प्रारंभिक शिक्षक स्मृती",
});

export default function EarlyTeachersLayout({ children }: { children: ReactNode }) {
  return children;
}
