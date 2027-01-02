"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/context/language-context";

type LoginErrorCode = "invalid" | "forbidden" | "network" | "session" | null;

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language, setLanguage } = useLanguage();
  const isEn = language === "en";

  const [checkingSession, setCheckingSession] = useState(true);
  const [mode, setMode] = useState<"login" | "forgot" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorCode, setErrorCode] = useState<LoginErrorCode>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // If an active administrator session already exists, go straight to the
  // dashboard. We probe the server-side admin check rather than merely
  // checking for any Supabase session.
  useEffect(() => {
    let cancelled = false;
    const isResetMode = searchParams.get("mode") === "reset";

    const supabase = createClient();
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (cancelled) return;
      if (event === "PASSWORD_RECOVERY") {
        setMode("reset");
        setCheckingSession(false);
      }
    });

    if (isResetMode) {
      setMode("reset");
      setCheckingSession(false);
      return () => {
        cancelled = true;
        authListener.subscription.unsubscribe();
      };
    }

    fetch("/api/admin/session", {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          router.replace("/admin");
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => {
        if (!cancelled) setCheckingSession(false);
      });

    return () => {
      cancelled = true;
      authListener.subscription.unsubscribe();
    };
  }, [router, searchParams]);

  useEffect(() => {
    const reason = searchParams.get("reason");
    if (reason === "forbidden") setErrorCode("forbidden");
    else if (reason === "error") setErrorCode("network");
  }, [searchParams]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorCode(null);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authError) {
        setErrorCode("invalid");
        return;
      }

      const res = await fetch("/api/admin/session", {
        cache: "no-store",
        credentials: "same-origin",
      });

      if (!res.ok) {
        await supabase.auth.signOut();
        setErrorCode("forbidden");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorCode("network");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setErrorCode(null);
    setNoticeMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: `${window.location.origin}/admin/login?mode=reset` }
      );
      if (error) {
        setErrorCode("network");
        return;
      }
      setNoticeMessage(
        isEn
          ? "If that email is registered, a password reset link has been sent. Check your inbox (and spam folder)."
          : "जर हा ईमेल नोंदणीकृत असेल, तर पासवर्ड रीसेट लिंक पाठवली आहे. कृपया तुमचा ईमेल इनबॉक्स (व स्पॅम फोल्डर) तपासा."
      );
    } catch {
      setErrorCode("network");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      setNoticeMessage(null);
      setErrorCode("invalid");
      return;
    }
    setSubmitting(true);
    setErrorCode(null);
    setNoticeMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setErrorCode("session");
        return;
      }
      const res = await fetch("/api/admin/session", {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (res.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      setMode("login");
      setNewPassword("");
      setNoticeMessage(
        isEn
          ? "Password updated! Please sign in with your new password."
          : "संकेतशब्द बदलला आहे! कृपया नवीन संकेतशब्दाने प्रवेश करा."
      );
    } catch {
      setErrorCode("network");
    } finally {
      setSubmitting(false);
    }
  };

  const errorMessage = (() => {
    if (errorCode === "invalid") {
      return isEn
        ? "Invalid administrator email or password."
        : "अवैध प्रशासक ईमेल किंवा संकेतशब्द.";
    }
    if (errorCode === "forbidden") {
      return isEn
        ? "This account does not have active administrator access."
        : "या खात्याला सक्रिय प्रशासक परवानगी नाही.";
    }
    if (errorCode === "session") {
      return isEn
        ? "Your session has ended. Please sign in again."
        : "तुमचे सत्र संपले आहे. कृपया पुन्हा प्रवेश करा.";
    }
    if (errorCode === "network") {
      return isEn
        ? "Could not reach the server. Check your internet connection and try again."
        : "सर्व्हरशी संपर्क होऊ शकला नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.";
    }
    return null;
  })();

  if (checkingSession) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#800020] text-white px-6">
        <Image
          src="/images/logo.png"
          alt="साहित्य निकेतन ग्रंथालय"
          width={76}
          height={76}
          priority
          className="h-16 w-16 rounded-full object-contain bg-white/10 p-1.5"
        />
        <div className="text-center">
          <p className="text-lg font-extrabold font-marathi-heading">
            साहित्य निकेतन
          </p>
          <p className="text-xs text-white/70 mt-0.5">
            प्रशासक नियंत्रण कक्ष
          </p>
        </div>
        <Loader2 className="h-6 w-6 animate-spin text-[#E5B869]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-[#F5EFE6] dark:bg-[#120B0D] font-marathi-body">
      <div className="w-full max-w-sm">
        {/* Brand mark */}
        <div className="flex flex-col items-center text-center gap-2.5 mb-5">
          <div className="h-20 w-20 rounded-2xl bg-[#800020] shadow-lg shadow-[#800020]/20 flex items-center justify-center p-2.5">
            <Image
              src="/images/logo.png"
              alt="साहित्य निकेतन ग्रंथालय"
              width={64}
              height={64}
              priority
              className="h-full w-full object-contain rounded-full"
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#3D1F1A] dark:text-stone-100 font-marathi-heading">
              साहित्य निकेतन Admin
            </h1>
            <p className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-1">
              {isEn
                ? "Library Content Management System"
                : "ग्रंथालय व्यवस्थापन प्रणाली"}
            </p>
          </div>
        </div>

        {/* Login card */}
        <main className="rounded-3xl bg-white dark:bg-[#1B1114] border border-[#E7DACB] dark:border-[#332228] shadow-xl shadow-[#5C1010]/10 overflow-hidden">
          <div className="bg-[#800020] px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="h-5 w-5 text-[#E5B869] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-white leading-tight">
                  प्रशासक प्रवेश
                </p>
                <p className="text-[11px] text-white/70 font-medium">
                  Administrator Sign In
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLanguage(isEn ? "mr" : "en")}
              className="shrink-0 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 transition-colors cursor-pointer"
              aria-label="Switch language"
            >
              {isEn ? "मराठी" : "EN"}
            </button>
          </div>

          {mode === "login" && (
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {noticeMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{noticeMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-3 text-xs font-semibold text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-bold text-stone-700 dark:text-stone-300"
                >
                  {isEn ? "Administrator Email" : "प्रशासक ईमेल"}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sahityaniketan.org"
                  className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FFFCF8] dark:bg-[#24171B] px-3.5 py-3 text-[15px] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 outline-none focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-bold text-stone-700 dark:text-stone-300"
                  >
                    {isEn ? "Password" : "संकेतशब्द"}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setErrorCode(null);
                      setNoticeMessage(null);
                    }}
                    className="text-[11px] font-bold text-[#800020] hover:underline dark:text-[#E5B869] cursor-pointer"
                  >
                    {isEn ? "Forgot password?" : "संकेतशब्द विसरलात?"}
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FFFCF8] dark:bg-[#24171B] px-3.5 py-3 pr-11 text-[15px] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 outline-none focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={
                      showPassword
                        ? isEn
                          ? "Hide password"
                          : "संकेतशब्द लपवा"
                        : isEn
                          ? "Show password"
                          : "संकेतशब्द दाखवा"
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#800020] hover:bg-[#66001A] active:scale-[0.99] disabled:opacity-70 disabled:cursor-wait text-white font-extrabold text-sm py-3.5 flex items-center justify-center gap-2 transition-all shadow-md shadow-[#800020]/20 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#E5B869]" />
                    <span>{isEn ? "Signing in..." : "प्रवेश होत आहे..."}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 text-[#E5B869]" />
                    <span>{isEn ? "Sign In" : "प्रवेश करा"}</span>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] leading-relaxed text-stone-500 dark:text-stone-400 pt-1">
                {isEn
                  ? "Authorised library administrators only."
                  : "फक्त अधिकृत ग्रंथालय प्रशासकांसाठी."}
              </p>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="p-5 space-y-4">
              {noticeMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{noticeMessage}</span>
                </div>
              )}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-3 text-xs font-semibold text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                {isEn
                  ? "Enter your administrator email and we'll send you a secure password reset link."
                  : "तुमचा प्रशासक ईमेल टाका — आम्ही तुम्हाला सुरक्षित पासवर्ड रीसेट लिंक पाठवू."}
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-reset-email"
                  className="block text-xs font-bold text-stone-700 dark:text-stone-300"
                >
                  {isEn ? "Administrator Email" : "प्रशासक ईमेल"}
                </label>
                <input
                  id="admin-reset-email"
                  type="email"
                  inputMode="email"
                  autoCapitalize="none"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vivek@sahityaniketan.org"
                  className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FFFCF8] dark:bg-[#24171B] px-3.5 py-3 text-[15px] text-stone-900 dark:text-stone-100 outline-none focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#800020] hover:bg-[#66001A] disabled:opacity-70 text-white font-extrabold text-sm py-3.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin text-[#E5B869]" />}
                <span>{isEn ? "Send Reset Link" : "रीसेट लिंक पाठवा"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorCode(null);
                  setNoticeMessage(null);
                }}
                className="w-full text-center text-xs font-bold text-stone-600 hover:text-[#800020] dark:text-stone-400 cursor-pointer"
              >
                {isEn ? "← Back to Sign In" : "← प्रवेशाकडे परत जा"}
              </button>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetSubmit} className="p-5 space-y-4">
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-3 text-xs font-semibold text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    {errorCode === "invalid"
                      ? isEn
                        ? "Password must be at least 8 characters."
                        : "संकेतशब्द किमान ८ अक्षरांचा असावा."
                      : errorMessage}
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-new-password"
                  className="block text-xs font-bold text-stone-700 dark:text-stone-300"
                >
                  {isEn ? "New Password (min 8 characters)" : "नवीन संकेतशब्द (किमान ८ अक्षरे)"}
                </label>
                <input
                  id="admin-new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-[#FFFCF8] dark:bg-[#24171B] px-3.5 py-3 text-[15px] text-stone-900 dark:text-stone-100 outline-none focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#800020] hover:bg-[#66001A] disabled:opacity-70 text-white font-extrabold text-sm py-3.5 flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin text-[#E5B869]" />}
                <span>{isEn ? "Save New Password" : "नवीन संकेतशब्द जतन करा"}</span>
              </button>
            </form>
          )}
        </main>

        <p className="text-center text-[11px] font-medium text-stone-500 dark:text-stone-500 mt-5">
          साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई
        </p>
      </div>
    </div>
  );
}
