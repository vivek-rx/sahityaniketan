"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, Languages, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAdminLanguage } from "@/context/admin-language-context";
import { ADMIN_NAV_GROUPS } from "@/components/admin/admin-nav-config";
import { cn } from "@/lib/utils";

/**
 * Single, always-labeled, warm heritage sidebar for Sahitya Niketan Admin.
 * Replaces the confusing icon-only DoubleNavbar and removes every duplicate link.
 */
export function DoubleNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, toggleLang } = useAdminLanguage();
  const isMr = lang === "mr";

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E5DDD0] bg-[#FFFCF6] dark:border-[#2C1E23] dark:bg-[#170F12] lg:flex sticky top-0 h-screen">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-[#EFE7D8] px-5 py-4 dark:border-[#2C1E23]">
        <Link href="/admin" className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#FAF4E8] p-1 shadow-2xs">
            <Image
              src="/images/logo.png"
              alt="Sahitya Niketan"
              width={32}
              height={32}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-marathi-heading text-sm font-extrabold text-[#5A0A1A] dark:text-[#FAF2E8]">
              {isMr ? "साहित्य निकेतन" : "Sahitya Niketan"}
            </p>
            <p className="truncate text-[11px] font-medium text-[#7A6858] dark:text-[#B8A699]">
              {isMr ? "ग्रंथालय व्यवस्थापन" : "Library Admin"}
            </p>
          </div>
        </Link>
      </div>

      {/* Grouped Navigation — every page appears once, clearly labeled */}
      <nav
        aria-label={isMr ? "प्रशासक विभाग" : "Admin sections"}
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.id}>
            <p
              className={cn(
                "mb-2 px-3 font-bold text-[#8A7968] dark:text-[#A99888]",
                isMr ? "text-xs" : "text-[11px] uppercase tracking-[0.14em]"
              )}
            >
              {isMr ? group.titleMr : group.titleEn}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                        active
                          ? "bg-[#800020] text-[#FFF9F0] shadow-xs"
                          : "text-[#3A2D24] hover:bg-[#F3ECE3] hover:text-[#800020] dark:text-[#E5D7C8] dark:hover:bg-[#24171C] dark:hover:text-[#E5B869]"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active
                            ? "text-[#F4D98C]"
                            : "text-[#8A7968] dark:text-[#A99888]"
                        )}
                      />
                      <span className="truncate">
                        {isMr ? item.labelMr : item.labelEn}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Controls — ONE Language Toggle, ONE View Website, ONE Sign Out */}
      <div className="space-y-1.5 border-t border-[#EFE7D8] p-3 dark:border-[#2C1E23]">
        <button
          type="button"
          onClick={toggleLang}
          className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-[#3A2D24] transition-colors hover:bg-[#F3ECE3] dark:text-[#E5D7C8] dark:hover:bg-[#24171C]"
        >
          <span className="flex items-center gap-2.5">
            <Languages className="h-4 w-4 text-[#800020] dark:text-[#E5B869]" />
            <span>{isMr ? "भाषा बदला" : "Language"}</span>
          </span>
          <span className="rounded-md bg-[#F3ECE3] px-2 py-0.5 text-[11px] font-bold text-[#800020] dark:bg-[#2C1E23] dark:text-[#E5B869]">
            {isMr ? "English" : "मराठी"}
          </span>
        </button>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#3A2D24] transition-colors hover:bg-[#F3ECE3] hover:text-[#800020] dark:text-[#E5D7C8] dark:hover:bg-[#24171C] dark:hover:text-[#E5B869]"
        >
          <ExternalLink className="h-4 w-4 text-[#8A7968] dark:text-[#A99888]" />
          <span>{isMr ? "मुख्य संकेतस्थळ पहा" : "View Website"}</span>
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-4 w-4" />
          <span>{isMr ? "बाहेर पडा" : "Sign Out"}</span>
        </button>
      </div>
    </aside>
  );
}

export default DoubleNavbar;
