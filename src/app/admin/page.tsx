"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Images,
  Megaphone,
  Presentation,
  RefreshCw,
} from "lucide-react";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { useAdminLanguage } from "@/context/admin-language-context";
import {
  getDashboardStats,
  getRecentActivity,
  type DashboardStats,
} from "@/lib/actions/dashboard";
import type { AuditLog } from "@/types/database";

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

function formatNum(value: number, isMr: boolean): string {
  const s = String(value);
  return isMr ? s.replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)]) : s;
}

export default function AdminDashboardPage() {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, logs] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(8),
      ]);
      setStats(s);
      setActivity(logs as AuditLog[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isMr
            ? "माहिती लोड करता आली नाही."
            : "Could not load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quickActions = [
    {
      href: "/admin/books",
      title: isMr ? "पुस्तक जोडा / बदला" : "Manage Books",
      desc: isMr
        ? "नवीन पुस्तक जोडा किंवा इंटरनेटवरून कव्हर आणा"
        : "Add books, edit details, or fetch covers",
      icon: BookOpen,
      primary: true,
    },
    {
      href: "/admin/events",
      title: isMr ? "कार्यक्रम जोडा" : "Manage Events",
      desc: isMr
        ? "व्याख्याने व सांस्कृतिक कार्यक्रमांची माहिती टाका"
        : "Create or edit upcoming library events",
      icon: Calendar,
    },
    {
      href: "/admin/carousel",
      title: isMr ? "मुख्य बॅनर बदला" : "Hero Carousel",
      desc: isMr
        ? "मुखपृष्ठावरील स्लाइड्स आणि फोटो बदला"
        : "Upload or reorder homepage banner slides",
      icon: Presentation,
    },
    {
      href: "/admin/noticeboard",
      title: isMr ? "सूचना प्रसिद्ध करा" : "Post Notice",
      desc: isMr
        ? "ताज्या सूचना व परिपत्रके लगेच लावा"
        : "Publish live updates to the notice board",
      icon: Megaphone,
    },
  ];

  const statCards = [
    {
      href: "/admin/books",
      label: isMr ? "एकूण पुस्तके" : "Total Books",
      value: stats?.totalBooks ?? 0,
      icon: BookOpen,
    },
    {
      href: "/admin/events",
      label: isMr ? "आगामी कार्यक्रम" : "Upcoming Events",
      value: stats?.upcomingEvents ?? 0,
      icon: Calendar,
    },
    {
      href: "/admin/carousel",
      label: isMr ? "सक्रिय बॅनर स्लाइड्स" : "Active Banner Slides",
      value: stats?.activeSlides ?? 0,
      icon: Presentation,
    },
    {
      href: "/admin/gallery",
      label: isMr ? "गॅलरी छायाचित्रे" : "Gallery Photos",
      value: stats?.totalGalleryPhotos ?? 0,
      icon: Images,
    },
    {
      href: "/admin/noticeboard",
      label: isMr ? "सक्रिय सूचना" : "Active Notices",
      value: stats?.activeNotices ?? 0,
      icon: Megaphone,
    },
  ];

  return (
    <div className="min-h-screen">
      <AdminTopbar
        title={isMr ? "आढावा" : "Overview"}
        subtitle={
          isMr
            ? "साहित्य निकेतन ग्रंथालय — मुख्य नियंत्रण कक्ष"
            : "Sahitya Niketan Library — Quick Launchpad"
        }
        actions={
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DFD4C4] bg-white px-3 py-2 text-xs font-bold text-[#3A2D24] transition-colors hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:bg-[#22161B] dark:text-[#FAF2E8]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">{isMr ? "ताजे करा" : "Refresh"}</span>
          </button>
        }
      />

      <main className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {/* 1. Calm 4-Button Launchpad — the most common librarian tasks */}
        <section>
          <h2 className="mb-4 font-marathi-heading text-base font-extrabold text-[#1E1915] dark:text-[#FAF2E8]">
            {isMr ? "काय करायचे आहे?" : "Quick Actions"}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className={
                    action.primary
                      ? "group flex flex-col justify-between rounded-2xl bg-[#800020] p-5 text-[#FFF9F0] shadow-sm transition-colors hover:bg-[#66001A]"
                      : "group flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-2xs transition-colors hover:border-[#C5A059] dark:border-[#2C1E23] dark:bg-[#1C1216]"
                  }
                >
                  <div>
                    <div
                      className={
                        action.primary
                          ? "flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-[#F4D98C]"
                          : "flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF4E8] text-[#800020] dark:bg-[#27191E] dark:text-[#E5B869]"
                      }
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-marathi-heading text-base font-bold">
                      {action.title}
                    </h3>
                    <p
                      className={
                        action.primary
                          ? "mt-1 text-xs leading-relaxed text-[#F5EBDD]/85"
                          : "mt-1 text-xs leading-relaxed text-[#6B5A4D] dark:text-[#B8A699]"
                      }
                    >
                      {action.desc}
                    </p>
                  </div>
                  <span
                    className={
                      action.primary
                        ? "mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#F4D98C]"
                        : "mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#800020] dark:text-[#E5B869]"
                    }
                  >
                    {isMr ? "उघडा" : "Open"}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 2. Live Database Counts */}
        <section>
          <h2 className="mb-4 font-marathi-heading text-base font-extrabold text-[#1E1915] dark:text-[#FAF2E8]">
            {isMr ? "सद्यस्थिती" : "Live Counts"}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  href={card.href}
                  className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-2xs transition-colors hover:border-[#C5A059] dark:border-[#2C1E23] dark:bg-[#1C1216]"
                >
                  <Icon className="h-4 w-4 text-[#800020] dark:text-[#E5B869]" />
                  <p className="mt-3 font-marathi-heading text-2xl font-extrabold tabular-nums text-[#1E1915] dark:text-[#FAF2E8]">
                    {loading ? "…" : formatNum(card.value, isMr)}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#6B5A4D] dark:text-[#B8A699]">
                    {card.label}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Recent Activity */}
        <section className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white shadow-2xs dark:border-[#2C1E23] dark:bg-[#1C1216]">
          <div className="flex items-center justify-between border-b border-[#EFE7D8] px-5 py-4 dark:border-[#2C1E23]">
            <h2 className="font-marathi-heading text-base font-extrabold text-[#1E1915] dark:text-[#FAF2E8]">
              {isMr ? "अलीकडील बदल" : "Recent Activity"}
            </h2>
            <Clock className="h-4 w-4 text-[#8A7968]" />
          </div>

          {loading ? (
            <div className="px-5 py-8 text-center text-xs text-[#7A6858]">
              {isMr ? "लोड होत आहे..." : "Loading activity..."}
            </div>
          ) : activity.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-[#7A6858]">
              {isMr ? "अद्याप कोणतीही नोंद नाही." : "No recent actions yet."}
            </div>
          ) : (
            <ul className="divide-y divide-[#EFE7D8] dark:divide-[#2C1E23]">
              {activity.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <span className="mr-2 inline-block rounded bg-[#FAF4E8] px-2 py-0.5 text-[11px] font-bold text-[#800020] dark:bg-[#27191E] dark:text-[#E5B869]">
                      {log.action}
                    </span>
                    <span className="text-[#1E1915] dark:text-[#FAF2E8]">
                      {log.resource_title || log.resource_type}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-[#7A6858] dark:text-[#B8A699]">
                    {log.created_at
                      ? new Date(log.created_at).toLocaleString(isMr ? "mr-IN" : "en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
