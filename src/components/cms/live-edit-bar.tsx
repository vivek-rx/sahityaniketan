"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bold,
  Check,
  FilePlus2,
  Italic,
  Link2,
  Loader2,
  Pencil,
  RotateCcw,
  Save,
  Underline,
  X,
} from "lucide-react";
import { useLiveEdit } from "@/context/live-edit-context";

/**
 * Floating Word-style live editing toolbar.
 * Renders NULL for regular public visitors and inside /admin.
 */
export function LiveEditBar() {
  const pathname = usePathname();
  const {
    canEdit,
    adminRole,
    isEditMode,
    setEditMode,
    saving,
    statusMsg,
    errorMsg,
    pendingCount,
    saveAll,
    discardAll,
  } = useLiveEdit();

  if (!canEdit || pathname?.startsWith("/admin")) return null;

  const exec = (cmd: string, value?: string) => {
    try {
      document.execCommand(cmd, false, value);
    } catch {
      // ignore unsupported command
    }
  };

  const handleLink = () => {
    const url = window.prompt("Enter link URL (https://... or /path):");
    if (!url) return;
    if (url.startsWith("https://") || url.startsWith("http://") || url.startsWith("/")) {
      exec("createLink", url);
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 z-[70] flex w-max max-w-[95vw] -translate-x-1/2 flex-col items-center gap-2 lg:bottom-5">
      {/* Inline Feedback Toast */}
      {(statusMsg || errorMsg) && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md ${
            errorMsg
              ? "border-red-300 bg-red-50/95 text-red-800 dark:border-red-800 dark:bg-red-950/95 dark:text-red-200"
              : "border-[#E5B869]/50 bg-[#1C1216]/95 text-[#FAF2E8]"
          }`}
        >
          {!errorMsg && <Check className="h-3.5 w-3.5 text-[#E5B869]" />}
          <span className="max-w-[75vw] truncate">{errorMsg || statusMsg}</span>
        </div>
      )}

      {/* Main Dock Bar */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#E5B869]/40 bg-[#1C1216]/95 px-2.5 py-2 text-[#FAF2E8] shadow-[0_14px_40px_-10px_rgba(0,0,0,0.65)] backdrop-blur-md">
        {!isEditMode ? (
          <>
            <span className="hidden pl-2 pr-1 text-[11px] font-medium text-[#D5C2B4] sm:inline">
              {adminRole === "super_admin" ? "Super Admin" : "Librarian"}
            </span>
            <button
              type="button"
              onClick={() => setEditMode(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#800020] px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#9B1B30]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Page</span>
            </button>
            <Link
              href="/admin/pages"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#FAF2E8] transition-colors hover:border-[#E5B869] hover:text-[#E5B869]"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              <span>Pages</span>
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium text-[#D5C2B4] transition-colors hover:text-white"
            >
              Admin
            </Link>
          </>
        ) : (
          <>
            {/* Word-style formatting controls (keep selection via onMouseDown preventDefault) */}
            <div className="flex items-center gap-0.5 border-r border-white/15 pr-1.5">
              <button
                type="button"
                title="Bold"
                onMouseDown={(e) => {
                  e.preventDefault();
                  exec("bold");
                }}
                className="cursor-pointer rounded-full p-1.5 text-[#FAF2E8] hover:bg-white/15"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Italic"
                onMouseDown={(e) => {
                  e.preventDefault();
                  exec("italic");
                }}
                className="cursor-pointer rounded-full p-1.5 text-[#FAF2E8] hover:bg-white/15"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Underline"
                onMouseDown={(e) => {
                  e.preventDefault();
                  exec("underline");
                }}
                className="cursor-pointer rounded-full p-1.5 text-[#FAF2E8] hover:bg-white/15"
              >
                <Underline className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Insert Link"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleLink();
                }}
                className="cursor-pointer rounded-full p-1.5 text-[#FAF2E8] hover:bg-white/15"
              >
                <Link2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Undo Typing"
                onMouseDown={(e) => {
                  e.preventDefault();
                  exec("undo");
                }}
                className="cursor-pointer rounded-full p-1.5 text-[#FAF2E8] hover:bg-white/15"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {pendingCount > 0 && (
              <button
                type="button"
                onClick={discardAll}
                disabled={saving}
                className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-[#D5C2B4] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              onClick={saveAll}
              disabled={saving || pendingCount === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#E5B869] px-4 py-1.5 text-xs font-bold text-[#1C1216] transition-colors hover:bg-[#F4D98C] disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{pendingCount > 0 ? `Save (${pendingCount})` : "Saved"}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditMode(false)}
              title="Exit Edit Mode"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-[#FAF2E8] hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Done</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
