import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "प्रशासक प्रवेश",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

function LoginFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#800020] text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="h-6 w-6 rounded-full border-2 border-white/30 border-t-[#E5B869] animate-spin" />
        <span className="text-xs font-semibold text-white/80">
          प्रशासक प्रवेश लोड होत आहे...
        </span>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <AdminLoginForm />
    </Suspense>
  );
}
