"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clipboard,
  Copy,
  Link2,
  Loader2,
  Replace,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { uploadAdminFile } from "@/lib/upload-client";
import { useAdminLanguage } from "@/context/admin-language-context";
import { cn } from "@/lib/utils";

export const MIME_TYPES = {
  pdf: "application/pdf",
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  images: ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"],
} as const;

export interface DropzoneButtonProps {
  currentValue?: string;
  onUploadSuccess?: (url: string) => void;
  onClear?: () => void;
  onDrop?: (files: File[]) => void;
  title?: string;
  description?: string;
  buttonText?: string;
  bucket?: "cms-media" | "library" | "images";
  accept?: readonly string[] | string[];
  multiple?: boolean;
  enablePaste?: boolean;
  className?: string;
}

/**
 * Reliable, frustration-free image uploader for the admin panel.
 * Supports:
 *  - Clicking Upload / dragging a file
 *  - Real Paste-Image-URL text input with Apply button
 *  - Scoped Ctrl+V paste (only when focused inside this uploader!)
 *  - Crisp inline errors and instant live preview
 */
export function DropzoneButton({
  currentValue,
  onUploadSuccess,
  onClear,
  onDrop,
  title,
  description,
  buttonText,
  bucket = "cms-media",
  accept = MIME_TYPES.images,
  multiple = false,
  enablePaste = true,
  className,
}: DropzoneButtonProps) {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string>(currentValue || "");
  const [urlDraft, setUrlDraft] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setUploadedUrl(currentValue || "");
  }, [currentValue]);

  const handleFileUpload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        setErrorMessage(
          isMr
            ? "कृपया फक्त छायाचित्र (JPG, PNG, WebP) निवडा."
            : "Please choose an image file (JPG, PNG, or WebP)."
        );
        return;
      }

      if (file.size > 50 * 1024 * 1024) {
        setErrorMessage(
          isMr ? "छायाचित्र ५० MB पेक्षा लहान असावे." : "Image must be smaller than 50 MB."
        );
        return;
      }

      try {
        setIsUploading(true);
        setErrorMessage(null);
        const finalUrl = await uploadAdminFile(file, { bucket });
        setUploadedUrl(finalUrl);
        onUploadSuccess?.(finalUrl);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : isMr
              ? "छायाचित्र अपलोड करता आले नाही."
              : "Upload failed. Please try again.";
        setErrorMessage(msg);
      } finally {
        setIsUploading(false);
      }
    },
    [bucket, isMr, onUploadSuccess]
  );

  // Scoped paste: fires ONLY when user focuses inside this uploader box.
  const handleScopedPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (!enablePaste) return;
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) void handleFileUpload(file);
        return;
      }
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (
      !trimmed.startsWith("https://") &&
      !trimmed.startsWith("http://") &&
      !trimmed.startsWith("/")
    ) {
      setErrorMessage(
        isMr
          ? "वैध लिंक टाका (https://... किंवा /images/...)."
          : "Enter a valid URL starting with https:// or /."
      );
      return;
    }
    setErrorMessage(null);
    setUploadedUrl(trimmed);
    setUrlDraft("");
    onUploadSuccess?.(trimmed);
  };

  const handleCopy = () => {
    if (!uploadedUrl) return;
    void navigator.clipboard?.writeText(uploadedUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleRemove = () => {
    setUploadedUrl("");
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onClear?.();
    onUploadSuccess?.("");
  };

  const openPicker = () => fileInputRef.current?.click();

  return (
    <div
      tabIndex={-1}
      onPaste={handleScopedPaste}
      className={cn("space-y-3 focus:outline-none", className)}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={Array.isArray(accept) ? accept.join(",") : "image/*"}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          if (files.length === 0) return;
          onDrop?.(files);
          if (files[0]) void handleFileUpload(files[0]);
        }}
      />

      {uploadedUrl && !isUploading ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-2xs dark:border-[#3A2A2F] dark:bg-[#1E1418] sm:flex-row">
          <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-[#DFD4C4] bg-[#F3ECE3] dark:border-[#3A2A2F] dark:bg-[#120B0D]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={uploadedUrl}
              alt={isMr ? "निवडलेले छायाचित्र" : "Selected image preview"}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="w-full min-w-0 flex-1 space-y-2 text-center sm:text-left">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>{isMr ? "छायाचित्र तयार आहे" : "Image ready"}</span>
            </p>
            <p className="truncate font-mono text-[11px] text-[#7A6858] dark:text-[#B8A699]">
              {uploadedUrl}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 sm:justify-start">
              <button
                type="button"
                onClick={openPicker}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DFD4C4] bg-[#FAF6EE] px-3 py-1.5 text-xs font-bold text-[#3A2D24] transition-colors hover:bg-[#EFE6D6] dark:border-[#3A2A2F] dark:bg-[#271A1F] dark:text-[#FAF2E8]"
              >
                <Replace className="h-3.5 w-3.5" />
                <span>{isMr ? "बदला" : "Replace"}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DFD4C4] bg-white px-3 py-1.5 text-xs font-bold text-[#3A2D24] transition-colors hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:bg-[#22161B] dark:text-[#FAF2E8]"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{copied ? (isMr ? "कॉपी झाले" : "Copied") : isMr ? "लिंक कॉपी" : "Copy URL"}</span>
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isMr ? "काढा" : "Remove"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const files = Array.from(e.dataTransfer.files || []);
            if (files.length === 0) return;
            onDrop?.(files);
            if (files[0]) void handleFileUpload(files[0]);
          }}
          className={cn(
            "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors",
            isDragging
              ? "border-[#800020] bg-[#800020]/[0.06] dark:border-[#E5B869]"
              : "border-[#D8CCB8] bg-[#FAF6EE] dark:border-[#3A2A2F] dark:bg-[#1C1216]"
          )}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <Loader2 className="h-7 w-7 animate-spin text-[#800020] dark:text-[#E5B869]" />
              <p className="text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                {isMr ? "अपलोड होत आहे..." : "Uploading image..."}
              </p>
            </div>
          ) : (
            <>
              <UploadCloud className="h-8 w-8 text-[#800020] dark:text-[#E5B869]" />
              <p className="mt-2 text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                {title || (isMr ? "छायाचित्र येथे ड्रॅग करा" : "Drop an image here")}
              </p>
              {description && (
                <p className="mt-1 max-w-md text-xs text-[#6B5A4D] dark:text-[#B8A699]">
                  {description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={openPicker}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#800020] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#66001A]"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>{buttonText || (isMr ? "फोटो निवडा" : "Choose Image")}</span>
                </button>
                {enablePaste && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#6B5A4D] border border-[#E5DDD0] dark:border-[#3A2A2F] dark:bg-[#24171C] dark:text-[#B8A699]">
                    <Clipboard className="h-3 w-3 text-[#800020] dark:text-[#E5B869]" />
                    {isMr ? "येथे Ctrl+V पेस्ट चालते" : "Click & Ctrl+V to paste"}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Real URL input field — fixes the missing URL box */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A7968]" />
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyUrl();
              }
            }}
            placeholder={
              isMr
                ? "किंवा थेट फोटो लिंक पेस्ट करा (https://...)"
                : "Or paste a direct image URL (https://...)"
            }
            className="w-full rounded-xl border border-[#DFD4C4] bg-white py-2 pl-9 pr-3 text-xs text-[#1E1915] placeholder:text-[#9A897A] focus:border-[#800020] focus:outline-none focus:ring-1 focus:ring-[#800020] dark:border-[#3A2A2F] dark:bg-[#1E1418] dark:text-[#FAF2E8]"
          />
        </div>
        <button
          type="button"
          onClick={handleApplyUrl}
          disabled={!urlDraft.trim()}
          className="cursor-pointer rounded-xl border border-[#DFD4C4] bg-white px-3.5 py-2 text-xs font-bold text-[#3A2D24] transition-colors hover:border-[#800020] hover:text-[#800020] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A2A2F] dark:bg-[#22161B] dark:text-[#FAF2E8]"
        >
          {isMr ? "वापरा" : "Use URL"}
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default DropzoneButton;
