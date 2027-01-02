"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, RotateCcw, Upload } from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { useLiveEdit } from "@/context/live-edit-context";
import { uploadAdminFile } from "@/lib/upload-client";
import type { ContentLang } from "@/lib/cms-types";

interface EditableTextProps {
  id: string;
  value: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div" | "figcaption";
  className?: string;
  style?: React.CSSProperties;
  rich?: boolean;
}

/**
 * Word-like inline editable text.
 * Zero extra markup for public visitors. When the Super Admin / Librarian
 * turns on Edit Mode, click any text to edit right on the page.
 */
export function EditableText({
  id,
  value,
  as = "p",
  className,
  style,
  rich = true,
}: EditableTextProps) {
  const { language } = useLanguage();
  const lang = (language === "en" || language === "hi" ? language : "mr") as ContentLang;
  const { isEditMode, getTextValue, stageChange, hasOverride, hasPrevious, restoreKey, resetKey } =
    useLiveEdit();

  const current = getTextValue(id, lang, value);
  const Tag = as;
  const ref = useRef<HTMLElement>(null);

  const handleBlur = () => {
    const el = ref.current;
    if (!el) return;
    const nextVal = rich ? el.innerHTML.trim() : (el.textContent || "").trim();
    if (nextVal !== current) {
      stageChange({
        contentKey: id,
        lang,
        kind: rich ? "html" : "text",
        value: nextVal,
      });
    }
  };

  if (!isEditMode) {
    if (rich && current.includes("<")) {
      return (
        <Tag
          className={className}
          style={style}
          dangerouslySetInnerHTML={{ __html: current }}
        />
      );
    }
    return (
      <Tag className={className} style={style}>
        {current}
      </Tag>
    );
  }

  return (
    <span className="group/edit relative inline-block w-full max-w-full align-top">
      <Tag
        ref={ref as any}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        data-editable-key={id}
        style={style}
        className={`${className || ""} cursor-text rounded-md outline-1 outline-dashed outline-[#800020]/45 outline-offset-4 transition-all hover:outline-[#800020] focus:bg-[#FFFDF7]/90 focus:outline-2 focus:outline-solid focus:outline-[#800020] dark:outline-[#E5B869]/50 dark:focus:bg-[#24161B]/95 dark:focus:outline-[#E5B869]`}
        {...(rich
          ? { dangerouslySetInnerHTML: { __html: current } }
          : { children: current })}
      />
      {hasOverride(id, lang) && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (hasPrevious(id, lang)) {
              restoreKey(id, lang);
            } else {
              resetKey(id, lang);
            }
          }}
          title={hasPrevious(id, lang) ? "Restore previous edit" : "Reset to default"}
          className="absolute -right-2 -top-3 z-20 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5B869]/60 bg-[#1C1216] px-2 py-0.5 text-[10px] font-semibold text-[#F4D98C] opacity-0 shadow-md transition-opacity group-hover/edit:opacity-100"
        >
          <RotateCcw className="h-2.5 w-2.5" />
          <span>{hasPrevious(id, lang) ? "Undo" : "Reset"}</span>
        </button>
      )}
    </span>
  );
}

interface EditableImageProps {
  id: string;
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
}

/**
 * Click-to-replace inline image for Super Admin / Librarian in Edit Mode.
 * Uploads straight to Supabase `cms-media` bucket and stages the override.
 */
export function EditableImage({
  id,
  src,
  alt,
  className,
  sizes,
  priority,
  fill = true,
  width,
  height,
}: EditableImageProps) {
  const { language } = useLanguage();
  const lang = (language === "en" || language === "hi" ? language : "mr") as ContentLang;
  const { isEditMode, getImageValue, stageChange, hasOverride, resetKey } = useLiveEdit();
  const currentSrc = getImageValue(id, lang, src);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setUploadErr(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-48);
      const path = `live/${id.replace(/[^a-zA-Z0-9_-]+/g, "_")}-${Date.now()}-${safeName}`;
      const url = await uploadAdminFile(file, {
        bucket: "cms-media",
        path,
        filename: safeName,
      });
      stageChange({ contentKey: id, lang, kind: "image", value: url });
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      <Image
        src={currentSrc}
        alt={alt}
        fill={fill}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes}
        priority={priority}
        unoptimized={currentSrc.startsWith("http")}
        className={className}
      />
      {isEditMode && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/45 p-3 text-center backdrop-blur-[2px]">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              inputRef.current?.click();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white shadow-lg transition-colors hover:bg-[#9B1B30] disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{uploading ? "Uploading…" : "Replace Photo"}</span>
          </button>
          {uploadErr && (
            <p className="rounded-lg bg-red-950/90 px-2.5 py-1 text-[11px] font-medium text-red-200">
              {uploadErr}
            </p>
          )}
          {hasOverride(id, lang) && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                resetKey(id, lang);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#1C1216]/90 px-3 py-1 text-[11px] font-semibold text-[#F4D98C] hover:bg-[#1C1216]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Photo</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}
