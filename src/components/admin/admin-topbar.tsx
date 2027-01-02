"use client";

import { useState } from "react";
import { ExternalLink, Languages, LogOut, Menu } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { ADMIN_NAV_GROUPS } from "@/components/admin/admin-nav-config";
import { cn } from "@/lib/utils";
import { useAdminLanguage } from "@/context/admin-language-context";

interface AdminTopbarProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

/**
 * Slim, calm AdminTopbar.
 * Desktop keeps only page title + subtitle (+ optional page actions);
 * all global actions live ONCE in the sidebar.
 * Mobile uses the exact same ADMIN_NAV_GROUPS drawer — zero missing pages.
 */
export function AdminTopbar({ title, subtitle, actions }: AdminTopbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, toggleLang } = useAdminLanguage();
  const isMr = lang === "mr";

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-[#E5DDD0] bg-[#FFFCF6]/95 backdrop-blur-md dark:border-[#2C1E23] dark:bg-[#170F12]/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {/* Mobile Navigation Drawer */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label={isMr ? "मेनू उघडा" : "Open menu"}
              className="cursor-pointer rounded-xl border border-[#DFD4C4] bg-white p-2 text-[#3A2D24] transition-colors hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:bg-[#22161B] dark:text-[#FAF2E8] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex w-72 flex-col border-r border-[#E5DDD0] bg-[#FFFCF6] p-0 text-[#1E1915] dark:border-[#2C1E23] dark:bg-[#170F12] dark:text-[#FAF2E8]"
            >
              <SheetTitle className="sr-only">
                {isMr ? "प्रशासक मेनू" : "Admin Menu"}
              </SheetTitle>

              <div className="flex items-center gap-3 border-b border-[#EFE7D8] px-5 py-4 dark:border-[#2C1E23]">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#FAF4E8] p-1">
                  <Image
                    src="/images/logo.png"
                    alt="Sahitya Niketan"
                    width={32}
                    height={32}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <p className="font-marathi-heading text-sm font-extrabold text-[#5A0A1A] dark:text-[#FAF2E8]">
                    {isMr ? "साहित्य निकेतन" : "Sahitya Niketan"}
                  </p>
                  <p className="text-[11px] font-medium text-[#7A6858] dark:text-[#B8A699]">
                    {isMr ? "ग्रंथालय व्यवस्थापन" : "Library Admin"}
                  </p>
                </div>
              </div>

              <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {ADMIN_NAV_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p
                      className={cn(
                        "mb-1.5 px-3 font-bold text-[#8A7968] dark:text-[#A99888]",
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
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                                active
                                  ? "bg-[#800020] text-[#FFF9F0]"
                                  : "text-[#3A2D24] hover:bg-[#F3ECE3] dark:text-[#E5D7C8] dark:hover:bg-[#24171C]"
                              )}
                            >
                              <Icon
                                className={cn(
                                  "h-4 w-4 shrink-0",
                                  active ? "text-[#F4D98C]" : "text-[#8A7968]"
                                )}
                              />
                              <span>{isMr ? item.labelMr : item.labelEn}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>

              <div className="space-y-1.5 border-t border-[#EFE7D8] p-3 dark:border-[#2C1E23]">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-bold hover:bg-[#F3ECE3] dark:hover:bg-[#24171C]"
                >
                  <span className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-[#800020] dark:text-[#E5B869]" />
                    <span>{isMr ? "भाषा बदला" : "Language"}</span>
                  </span>
                  <span className="rounded bg-[#F3ECE3] px-2 py-0.5 text-[11px] text-[#800020] dark:bg-[#2C1E23] dark:text-[#E5B869]">
                    {isMr ? "English" : "मराठी"}
                  </span>
                </button>
                <Link
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold hover:bg-[#F3ECE3] dark:hover:bg-[#24171C]"
                >
                  <ExternalLink className="h-4 w-4 text-[#8A7968]" />
                  <span>{isMr ? "मुख्य संकेतस्थळ पहा" : "View Website"}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{isMr ? "बाहेर पडा" : "Sign Out"}</span>
                </button>
              </div>
            </SheetContent>
          </Sheet>

          <div className="min-w-0">
            <h1 className="truncate font-marathi-heading text-lg font-extrabold text-[#1E1915] dark:text-[#FAF2E8] sm:text-xl">
              {title || (isMr ? "ग्रंथालय व्यवस्थापन" : "Library Admin")}
            </h1>
            {subtitle && (
              <p className="truncate text-xs text-[#6B5A4D] dark:text-[#B8A699]">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
