"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface AdminToastContextValue {
  showToast: (message: string, kind?: ToastKind) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const AdminToastContext = createContext<AdminToastContextValue | null>(null);

let nextToastId = 1;

export function AdminToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, kind: ToastKind = "info") => {
      const id = nextToastId++;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, kind === "error" ? 5500 : 3500);
    },
    []
  );

  const value: AdminToastContextValue = {
    showToast,
    success: (m) => showToast(m, "success"),
    error: (m) => showToast(m, "error"),
    info: (m) => showToast(m, "info"),
  };

  return (
    <AdminToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={
              toast.kind === "success"
                ? "pointer-events-auto flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-900 shadow-lg dark:border-emerald-900/60 dark:bg-[#1B1416] dark:text-emerald-200"
                : toast.kind === "error"
                  ? "pointer-events-auto flex items-start gap-2.5 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-medium text-red-900 shadow-lg dark:border-red-900/60 dark:bg-[#1B1416] dark:text-red-200"
                  : "pointer-events-auto flex items-start gap-2.5 rounded-xl border border-[#E5DDD0] bg-white px-4 py-3 text-sm font-medium text-[#1E1915] shadow-lg dark:border-[#3A2A2F] dark:bg-[#1B1416] dark:text-[#FAF2E8]"
            }
          >
            {toast.kind === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : toast.kind === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#800020] dark:text-[#E5B869]" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Close"
              className="shrink-0 cursor-pointer rounded p-0.5 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </AdminToastContext.Provider>
  );
}

export function useAdminToast(): AdminToastContextValue {
  const ctx = useContext(AdminToastContext);
  if (!ctx) {
    return {
      showToast: () => {},
      success: () => {},
      error: () => {},
      info: () => {},
    };
  }
  return ctx;
}
