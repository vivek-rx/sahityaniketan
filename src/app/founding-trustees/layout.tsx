import type { ReactNode } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "पहिले विश्वस्त मंडळ (१९६२)",
  description:
    "सोसायटीज रजिस्ट्रेशन ॲक्ट १८६० अंतर्गत नोंदणी (BHR/3/1962) करणारे साहित्य निकेतन ग्रंथालयाचे पहिले विश्वस्त मंडळ.",
  path: "/founding-trustees",
  image: "/images/real/library_inauguration_plaque.webp",
  imageAlt: "साहित्य निकेतन १९६२ पहिले विश्वस्त मंडळ",
});

export default function FoundingTrusteesLayout({ children }: { children: ReactNode }) {
  return children;
}
