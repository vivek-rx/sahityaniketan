"use client";

import { AdminAuthGuard } from "@/components/admin/admin-auth-guard";
import { AdminLanguageProvider } from "@/context/admin-language-context";
import { AdminToastProvider } from "@/components/admin/admin-toast";
import { DoubleNavbar } from "@/components/admin/double-navbar";
import { usePathname } from "next/navigation";

const NO_AUTH_ROUTES = ["/admin/login"];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (NO_AUTH_ROUTES.includes(pathname)) {
    return <>{children}</>;
  }

  return (
    <AdminAuthGuard>
      <AdminLanguageProvider>
        <AdminToastProvider>
          <div className="flex min-h-screen bg-[#FAF8F5] font-marathi-body text-[#1E1915] dark:bg-[#120B0D] dark:text-[#FAF2E8]">
            <DoubleNavbar />
            <div className="flex min-w-0 flex-1 flex-col">{children}</div>
          </div>
        </AdminToastProvider>
      </AdminLanguageProvider>
    </AdminAuthGuard>
  );
}
