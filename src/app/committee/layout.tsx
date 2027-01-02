import type { ReactNode } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "कार्यकारिणी मंडळ (२०२३-२४ ते २०२८-२९)",
  description:
    "साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाईचे विद्यमान कार्यकारिणी मंडळ — अध्यक्ष, उपाध्यक्ष, कार्यवाह, सहकार्यवाहक, कोषाध्यक्ष आणि सदस्य.",
  path: "/committee",
  image: "/images/real/library_signboard.png",
  imageAlt: "साहित्य निकेतन कार्यकारिणी मंडळ",
});

export default function CommitteeLayout({ children }: { children: ReactNode }) {
  return children;
}
