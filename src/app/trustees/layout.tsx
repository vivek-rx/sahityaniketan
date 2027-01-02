import type { ReactNode } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "विद्यमान विश्वस्त मंडळ",
  description:
    "साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाईचे विद्यमान विश्वस्त मंडळ आणि संस्थात्मक प्रशासन (नोंदणी क्र. BHR/3/1962).",
  path: "/trustees",
  image: "/images/real/library_signboard.png",
  imageAlt: "साहित्य निकेतन ग्रंथालयाची ऐतिहासिक इमारत",
});

export default function TrusteesLayout({ children }: { children: ReactNode }) {
  return children;
}
