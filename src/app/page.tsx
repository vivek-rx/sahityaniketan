import type { Metadata } from "next";
import { Navbar, Footer } from "@/components/layout";
import {
  HeroCarousel,
  HomeTrustBar,
  Scroll3DShowcase,
  LiterarySpotlightSection,
  HomeLiveActivity,
  HomeHeritageSplit,
  TestimonialsSection,
  HomeJoinAndDonate,
  type HomeActivityItem,
} from "@/components/home";
import { getNotices } from "@/lib/actions/notices";
import { getUpcomingEvents } from "@/lib/actions/events";
import { getPublishedPosts } from "@/lib/actions/posts";
import { buildPageMetadata } from "@/lib/metadata";
import { SITE_NAME_MR } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: `${SITE_NAME_MR} — स्थापना १ ऑगस्ट १९४५`,
  description:
    "महाराष्ट्र शासन वर्ग 'अ' मान्यताप्राप्त साहित्य निकेतन सार्वजनिक ग्रंथालय, मंडई बाजार रोड, अंबाजोगाई. ३९,९५३ मुद्रित ग्रंथ, दुर्मीळ मोडी व संस्कृत हस्तलिखिते, संदर्भ कक्ष आणि अभ्यासिका दालन.",
  path: "/",
  absoluteTitle: true,
  image: "/images/real/library_vintage_books.png",
  imageAlt: "साहित्य निकेतन ग्रंथालय — दुर्मीळ ग्रंथ व हस्तलिखित दालन",
});

function formatShortDate(raw?: string | null): string {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("mr-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default async function HomePage() {
  const [noticesRes, eventsRes, postsRes] = await Promise.all([
    getNotices(true).catch(() => []),
    getUpcomingEvents(2).catch(() => []),
    getPublishedPosts(2).catch(() => []),
  ]);

  const activity: HomeActivityItem[] = [];
  for (const n of (noticesRes || []).slice(0, 2)) {
    activity.push({
      id: `notice-${n.id}`,
      kind: "notice",
      title: n.title,
      meta: formatShortDate(n.created_at),
      href: n.link || "/news",
    });
  }
  for (const e of (eventsRes || []).slice(0, 2)) {
    activity.push({
      id: `event-${e.id}`,
      kind: "event",
      title: e.title_marathi || e.title,
      meta: formatShortDate(e.event_date),
      href: "/events",
    });
  }
  for (const p of (postsRes || []).slice(0, 2)) {
    activity.push({
      id: `story-${p.id}`,
      kind: "story",
      title: p.title_marathi || p.title,
      meta: formatShortDate(p.published_at || p.created_at),
      href: `/stories/${p.slug}`,
    });
  }

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="relative z-10 min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        {/* Page-level H1: visually hidden so the hero carousel stays intact */}
        <h1 className="sr-only">
          साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई — स्थापना १ ऑगस्ट १९४५
        </h1>

        {/* 1. Original Dynamic Hero Carousel (Admin controlled) */}
        <HeroCarousel />

        {/* 2. Slim Trust Row */}
        <HomeTrustBar />

        {/* 3. Signature Scroll-linked 3D Book Moment (Mrityunjay) */}
        <Scroll3DShowcase />

        {/* 4. Original Literary Spotlight (Marathi author face, live search bar, filters & 3D shelves) */}
        <LiterarySpotlightSection />

        {/* 5. Live Notices, Events & Stories from Supabase */}
        <HomeLiveActivity items={activity.slice(0, 4)} />

        {/* 6. Compact Heritage Split */}
        <HomeHeritageSplit />

        {/* 7. Real Reader Voices (hidden until real quotes are added in /admin/testimonials) */}
        <TestimonialsSection />

        {/* 8. Membership + Book Donation (always visible, zero opacity:0 void) */}
        <HomeJoinAndDonate />
      </main>
      <Footer />
    </>
  );
}
