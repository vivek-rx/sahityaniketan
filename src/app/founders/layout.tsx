import type { ReactNode } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "१९४५ चे संस्थापक व अग्रणी",
  description:
    "१ ऑगस्ट १९४५ रोजी साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाईची स्थापना करणारे ध्येयवादी तरुण व संस्थापक अग्रणी.",
  path: "/founders",
  image: "/images/real/library_inauguration_plaque.webp",
  imageAlt: "साहित्य निकेतन १९४५ चे संस्थापक",
});

export default function FoundersLayout({ children }: { children: ReactNode }) {
  return children;
}
