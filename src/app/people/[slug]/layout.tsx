import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { getPersonBySlug } from "@/lib/data/people";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = getPersonBySlug(slug);

  return buildPageMetadata({
    title: person ? `${person.name} — ${person.role[0]}` : "परिचय",
    description: person
      ? `साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई — ${person.name} (${person.role[0]}).`
      : "साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई.",
    path: `/people/${slug}`,
    image: "/images/real/library_signboard.png",
    imageAlt: person?.name || "साहित्य निकेतन ग्रंथालय",
  });
}

export default function PersonProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
