import type { ReactNode } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { getPostMetaBySlug } from "@/lib/actions/posts";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostMetaBySlug(slug).catch(() => null);

  return buildPageMetadata({
    title: post?.title || "वाचन व लेख",
    description:
      post?.excerpt?.replace(/\s+/g, " ").trim().slice(0, 160) ||
      "साहित्य निकेतन ग्रंथालयातील लेख — ऐतिहासिक संदर्भ, दुर्मीळ ग्रंथ आणि वाचन संस्कृती.",
    path: `/stories/${slug}`,
    image: post?.thumbnail_url || "/images/real/library_vintage_books.webp",
    imageAlt: post?.title || "साहित्य निकेतन ग्रंथालय",
  });
}

export default function StoryLayout({ children }: { children: ReactNode }) {
  return children;
}
