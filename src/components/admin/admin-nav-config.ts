import type { LucideIcon } from "lucide-react";
import {
  Award,
  BookOpen,
  Calendar,
  Camera,
  FileText,
  Images,
  LayoutDashboard,
  Megaphone,
  MessageSquareQuote,
  Presentation,
  Users,
} from "lucide-react";

export interface AdminNavLink {
  href: string;
  labelEn: string;
  labelMr: string;
  icon: LucideIcon;
  exact?: boolean;
}

export interface AdminNavGroup {
  id: string;
  titleEn: string;
  titleMr: string;
  items: AdminNavLink[];
}

/**
 * Single source of truth for both desktop sidebar and mobile drawer.
 * Every admin page appears exactly once, under one clear group, with pure
 * single-language labels (English OR Marathi — never mixed).
 */
export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: "manage",
    titleEn: "Manage",
    titleMr: "व्यवस्थापन",
    items: [
      {
        href: "/admin",
        labelEn: "Overview",
        labelMr: "आढावा",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        href: "/admin/books",
        labelEn: "Books",
        labelMr: "पुस्तके",
        icon: BookOpen,
      },
      {
        href: "/admin/authors",
        labelEn: "Authors",
        labelMr: "लेखक",
        icon: Users,
      },
      {
        href: "/admin/events",
        labelEn: "Events",
        labelMr: "कार्यक्रम",
        icon: Calendar,
      },
      {
        href: "/admin/pages",
        labelEn: "Pages Builder",
        labelMr: "पृष्ठे (Builder)",
        icon: FileText,
      },
    ],
  },
  {
    id: "homepage",
    titleEn: "Homepage",
    titleMr: "मुख्यपृष्ठ",
    items: [
      {
        href: "/admin/carousel",
        labelEn: "Hero Carousel",
        labelMr: "मुख्य बॅनर",
        icon: Presentation,
      },
      {
        href: "/admin/gallery",
        labelEn: "Gallery",
        labelMr: "छायाचित्र दालन",
        icon: Images,
      },
      {
        href: "/admin/noticeboard",
        labelEn: "Notice Board",
        labelMr: "सूचना फलक",
        icon: Megaphone,
      },
    ],
  },
  {
    id: "community",
    titleEn: "Community",
    titleMr: "समुदाय",
    items: [
      {
        href: "/admin/awards",
        labelEn: "Choice Awards",
        labelMr: "वाचक पुरस्कार",
        icon: Award,
      },
      {
        href: "/admin/stories",
        labelEn: "Stories",
        labelMr: "साहित्य संचित",
        icon: FileText,
      },
      {
        href: "/admin/testimonials",
        labelEn: "Testimonials",
        labelMr: "अभिप्राय",
        icon: MessageSquareQuote,
      },
      {
        href: "/admin/committee",
        labelEn: "Committee Photos",
        labelMr: "कार्यकारिणी फोटो",
        icon: Camera,
      },
    ],
  },
];
