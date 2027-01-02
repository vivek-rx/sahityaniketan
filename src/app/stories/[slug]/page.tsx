"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Bold,
  BookOpen,
  Check,
  Copy,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  Loader2,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Quote,
  Save,
  Type,
  Underline,
  Upload,
  X,
} from "lucide-react";
import { Navbar, Footer } from "@/components/layout";
import { FacebookIcon } from "@/components/ui/icons";
import { BobbingDots } from "@/components/ui/bobbing-dots";
import { useLanguage } from "@/context/language-context";
import { useLiveEdit } from "@/context/live-edit-context";
import { getPostBySlug, updatePost } from "@/lib/actions/posts";
import { uploadAdminFile } from "@/lib/upload-client";
import { SITE_URL } from "@/lib/site";
import { hapticSelect, hapticTap } from "@/lib/haptics";
import type { Post } from "@/types/database";

interface ParsedSection {
  id: string;
  level: 1 | 2 | 3;
  label: string;
}

interface ContentBlock {
  kind: "h2" | "h3" | "quote" | "image" | "p";
  text: string;
  id: string;
  src?: string;
}

function slugifyHeading(text: string, idx: number): string {
  const clean = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 36);
  return clean ? `sec-${clean}-${idx}` : `sec-${idx}`;
}

/** Parses plain-text or lightweight markdown stored in Supabase `posts.content`. */
function parseArticle(raw: string): { blocks: ContentBlock[]; toc: ParsedSection[] } {
  const lines = (raw || "").split(/\r?\n/);
  const blocks: ContentBlock[] = [];
  const toc: ParsedSection[] = [];
  let buffer: string[] = [];
  let counter = 0;

  const flushParagraph = () => {
    const joined = buffer.join(" ").trim();
    buffer = [];
    if (!joined) return;
    counter += 1;
    blocks.push({ kind: "p", text: joined, id: `p-${counter}` });
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      counter += 1;
      const text = line.slice(3).trim();
      const id = slugifyHeading(text, counter);
      blocks.push({ kind: "h2", text, id });
      toc.push({ id, level: 2, label: text });
      continue;
    }
    if (line.startsWith("### ")) {
      flushParagraph();
      counter += 1;
      const text = line.slice(4).trim();
      const id = slugifyHeading(text, counter);
      blocks.push({ kind: "h3", text, id });
      toc.push({ id, level: 3, label: text });
      continue;
    }
    if (line.startsWith("> ")) {
      flushParagraph();
      counter += 1;
      blocks.push({ kind: "quote", text: line.slice(2).trim(), id: `q-${counter}` });
      continue;
    }
    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushParagraph();
      counter += 1;
      blocks.push({
        kind: "image",
        text: imgMatch[1].trim(),
        src: imgMatch[2].trim(),
        id: `img-${counter}`,
      });
      continue;
    }
    buffer.push(line);
  }
  flushParagraph();

  return { blocks, toc };
}

function countWords(text: string): number {
  const cleaned = text.replace(/[#>*_`[\]()]/g, " ").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

/** Pure React inline formatter (**bold**, *italic*, <u>underline</u>, [text](url)). Zero XSS. */
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|<u>[^<]+<\/u>|\[[^\]]+\]\((?:https?:\/\/|\/)[^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**") && tok.endsWith("**")) {
      nodes.push(<strong key={key++} className="font-bold text-[#1E1915] dark:text-[#FAF2E8]">{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      nodes.push(<em key={key++} className="italic">{tok.slice(1, -1)}</em>);
    } else if (tok.startsWith("<u>") && tok.endsWith("</u>")) {
      nodes.push(<u key={key++} className="underline underline-offset-2">{tok.slice(3, -4)}</u>);
    } else {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (lm) {
        const external = lm[2].startsWith("http");
        nodes.push(
          <a
            key={key++}
            href={lm[2]}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="text-[#800020] underline underline-offset-2 hover:opacity-80 dark:text-[#E5B869]"
          >
            {lm[1]}
          </a>
        );
      } else {
        nodes.push(tok);
      }
    }
    last = m.index + tok.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export default function StoryDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { language } = useLanguage();
  const { canEdit } = useLiveEdit();

  const isEn = language === "en";
  const isHi = language === "hi";
  const headingFont = isEn ? "font-serif" : "font-marathi-heading";
  const t = (mr: string, hi: string, en: string) => (isEn ? en : isHi ? hi : mr);

  const [story, setStory] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [tocOpen, setTocOpen] = useState(true);
  const [activeSec, setActiveSec] = useState<string>("intro");

  // Super Admin / Librarian inline editing state (writes straight to Supabase `posts`)
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftExcerpt, setDraftExcerpt] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [draftCover, setDraftCover] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [saveErr, setSaveErr] = useState<string | null>(null);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const inlineImgInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slug) return;
      setLoading(true);
      try {
        const data = await getPostBySlug(slug);
        if (cancelled) return;
        setStory(data || null);
        if (data) {
          setDraftTitle(data.title || "");
          setDraftExcerpt(data.excerpt || "");
          setDraftContent(data.content || "");
          setDraftCover(data.thumbnail_url || "");
        }
      } catch {
        if (!cancelled) setStory(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const activeContent = editing ? draftContent : story?.content || "";
  const activeTitle = editing ? draftTitle : story?.title || "";
  const activeExcerpt = editing ? draftExcerpt : story?.excerpt || "";
  const activeCover = editing ? draftCover : story?.thumbnail_url || "";

  const { blocks, toc } = useMemo(() => parseArticle(activeContent), [activeContent]);

  const fullToc = useMemo<ParsedSection[]>(() => {
    const items: ParsedSection[] = [
      { id: "intro", level: 1, label: t("प्रस्तावना", "परिचय", "Introduction") },
      ...toc,
    ];
    return items;
  }, [toc, isEn, isHi]);

  const wordCount = useMemo(
    () => countWords(`${activeTitle} ${activeExcerpt} ${activeContent}`),
    [activeTitle, activeExcerpt, activeContent]
  );
  const readMinutes = Math.max(1, Math.round(wordCount / 180));

  // Track active section while scrolling
  useEffect(() => {
    if (editing || !story) return;
    const ids = fullToc.map((s) => s.id);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) setActiveSec(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0.05 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [fullToc, editing, story]);

  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = contentRef.current;
    if (!el) return;
    const start = el.selectionStart ?? draftContent.length;
    const end = el.selectionEnd ?? draftContent.length;
    const selected = draftContent.slice(start, end) || placeholder;
    const next =
      draftContent.slice(0, start) + before + selected + after + draftContent.slice(end);
    setDraftContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  };

  const handleUploadCover = async (file: File | undefined) => {
    if (!file) return;
    setUploadingCover(true);
    setSaveErr(null);
    try {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-48);
      const url = await uploadAdminFile(file, {
        bucket: "cms-media",
        path: `stories/${slug}-${Date.now()}-${safe}`,
        filename: safe,
      });
      setDraftCover(url);
    } catch (e: any) {
      setSaveErr(e?.message || "Cover upload failed");
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  const handleInsertInlineImage = async (file: File | undefined) => {
    if (!file) return;
    setSaveErr(null);
    try {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(-48);
      const url = await uploadAdminFile(file, {
        bucket: "cms-media",
        path: `stories/${slug}-inline-${Date.now()}-${safe}`,
        filename: safe,
      });
      insertSnippet(`\n\n![${file.name.replace(/\.[^.]+$/, "")}](${url})\n\n`);
    } catch (e: any) {
      setSaveErr(e?.message || "Image upload failed");
    } finally {
      if (inlineImgInputRef.current) inlineImgInputRef.current.value = "";
    }
  };

  const handleSaveStory = async () => {
    if (!story) return;
    setSaving(true);
    setSaveErr(null);
    setSaveNote(null);
    try {
      const updated = await updatePost(story.id, {
        title: draftTitle.trim() || story.title,
        excerpt: draftExcerpt.trim(),
        content: draftContent,
        thumbnail_url: draftCover.trim() || null,
      });
      setStory(updated);
      setEditing(false);
      setSaveNote(t("लेख जतन झाला", "लेख सहेजा गया", "Saved"));
      setTimeout(() => setSaveNote(null), 3000);
    } catch (e: any) {
      setSaveErr(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const currentUrl =
    typeof window !== "undefined" ? window.location.href : `${SITE_URL}/stories/${slug}`;
  const localeCode = isEn ? "en-IN" : isHi ? "hi-IN" : "mr-IN";
  const dateStr = story?.published_at
    ? new Date(story.published_at).toLocaleDateString(localeCode, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : t("अद्ययावत", "अद्यतन", "Updated");

  const shareText = `${activeTitle}\n\n${(activeExcerpt || activeContent).slice(0, 160)}\n\n${currentUrl}`;

  const copyLink = () => {
    hapticTap();
    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const shareWhatsApp = () => {
    hapticTap();
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, "_blank");
  };

  const shareFacebook = () => {
    hapticTap();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
      "_blank",
      "width=640,height=550"
    );
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[65vh] items-center justify-center bg-[#FAF6EE] font-marathi-body dark:bg-[#120B0D]">
          <div className="space-y-3 text-center">
            <BobbingDots size="lg" className="mx-auto text-[#800020] dark:text-[#E5B869]" />
            <p className="text-xs font-medium text-[#6B5D51] dark:text-[#B8A699]">
              {t("लेख उघडत आहे…", "लेख खुल रहा है…", "Loading article…")}
            </p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!story) {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[65vh] items-center justify-center bg-[#FAF6EE] p-4 font-marathi-body dark:bg-[#120B0D]">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-[#E5DAC6] bg-[#FFFCF6] p-8 text-center dark:border-[#332228] dark:bg-[#1A1215]">
            <BookOpen className="mx-auto h-10 w-10 text-[#8C6508] dark:text-[#E5B869]" />
            <h1 className={`${headingFont} text-xl font-bold text-[#1E1915] dark:text-[#FAF2E8]`}>
              {t("लेख सापडला नाही", "लेख नहीं मिला", "Article not found")}
            </h1>
            <p className="text-xs text-[#6B5D51] dark:text-[#B8A699]">
              {t(
                "हा लेख अप्रकाशित असू शकतो किंवा त्याचा पत्ता बदलला गेला आहे.",
                "यह लेख अप्रकाशित हो सकता है या इसका पता बदल गया होगा।",
                "This article may be unpublished or its address may have changed."
              )}
            </p>
            <Link
              href="/stories"
              className="inline-flex items-center gap-2 rounded-full bg-[#800020] px-5 py-2 text-xs font-bold text-white hover:bg-[#66001A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t("सर्व लेखांकडे परत जा", "सभी लेखों पर वापस", "Back to all stories")}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const categoryLabel =
    story.category === "blog"
      ? t("साहित्य विचार", "साहित्य विचार", "Literary Essay")
      : t("ग्रंथालय रोजनिशी", "पुस्तकालय डायरी", "Library Chronicle");

  return (
    <>
      <Navbar />
      <main
        id="main-content"
        className="min-h-screen bg-[#FAF6EE] font-marathi-body text-[#1E1915] transition-colors dark:bg-[#120B0D] dark:text-[#FAF2E8]"
      >
        {/* Minimal top bar (Substack-clean: Back link on left, Admin Edit/Save on right) */}
        <div className="border-b border-[#E5DAC6] bg-[#FAF6EE] dark:border-[#2C1E23] dark:bg-[#120B0D]">
          <div className="mx-auto flex max-w-[760px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <Link
                href="/stories"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C4E42] transition-colors hover:text-[#800020] dark:text-[#C4B4A6] dark:hover:text-[#E5B869]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t("सर्व लेख", "सभी लेख", "All Stories")}</span>
              </Link>
              {saveNote && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6508] dark:text-[#E5B869]">
                  <Check className="h-3.5 w-3.5" />
                  {saveNote}
                </span>
              )}
              {saveErr && (
                <span className="text-xs font-semibold text-red-700 dark:text-red-300">
                  {saveErr}
                </span>
              )}
            </div>

            {canEdit && (
              <div className="flex items-center gap-2">
                {!editing ? (
                  <button
                    type="button"
                    onClick={() => {
                      hapticTap();
                      setEditing(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#800020] px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#66001A]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t("संपादित करा", "संपादित करें", "Edit Story")}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftTitle(story.title || "");
                        setDraftExcerpt(story.excerpt || "");
                        setDraftContent(story.content || "");
                        setDraftCover(story.thumbnail_url || "");
                        setEditing(false);
                        setSaveErr(null);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DFD2BC] bg-[#FFFCF6] px-3.5 py-1.5 text-xs font-semibold text-[#5C4E42] hover:text-[#1E1915] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#C4B4A6]"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>{t("रद्द करा", "रद्द करें", "Cancel")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveStory}
                      disabled={saving}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#E5B869] px-4 py-1.5 text-xs font-bold text-[#1C1216] transition-colors hover:bg-[#F4D98C] disabled:opacity-60"
                    >
                      {saving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>{t("प्रकाशित करा", "प्रकाशित करें", "Save & Publish")}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Single Centered Substack-Style Reading & Writing Column */}
        <article className="mx-auto max-w-[720px] px-5 pb-20 pt-10 sm:px-6 sm:pt-14">
          {/* Category Label */}
          <p
            className={`text-xs font-bold text-[#800020] dark:text-[#E5B869] ${
              isEn ? "uppercase tracking-[0.08em]" : "tracking-normal"
            }`}
          >
            {categoryLabel}
          </p>

          {/* 1. Headline */}
          <div id="intro" className="mt-2 scroll-mt-24">
            {editing ? (
              <textarea
                rows={2}
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder={t("लेखाचे शीर्षक", "लेख का शीर्षक", "Article title")}
                className={`${headingFont} w-full resize-none rounded-xl border border-dashed border-[#800020]/45 bg-[#FFFCF6] px-3 py-2 text-3xl font-bold leading-[1.2] text-[#1E1915] outline-none focus:border-solid focus:border-[#800020] dark:border-[#E5B869]/45 dark:bg-[#1A1215] dark:text-[#FAF2E8] sm:text-[2.6rem]`}
              />
            ) : (
              <h1
                className={`${headingFont} text-3xl font-bold leading-[1.2] text-[#1E1915] dark:text-[#FAF2E8] sm:text-[2.65rem]`}
                style={{ textWrap: "balance" }}
              >
                {activeTitle}
              </h1>
            )}
          </div>

          {/* 2. Subtitle / Lead Excerpt directly beneath headline */}
          {editing ? (
            <textarea
              rows={2}
              value={draftExcerpt}
              onChange={(e) => setDraftExcerpt(e.target.value)}
              placeholder={t("संक्षिप्त उपशीर्षक…", "संक्षिप्त उपशीर्षक…", "Add a subtitle…")}
              className="mt-3 w-full resize-none rounded-xl border border-dashed border-[#C5A059] bg-[#FFFCF6] px-3 py-2 text-lg leading-relaxed text-[#5C4E42] outline-none focus:border-solid focus:border-[#800020] dark:bg-[#1A1215] dark:text-[#D5C2B4]"
            />
          ) : (
            activeExcerpt && (
              <p className="mt-3.5 text-[17.5px] leading-[1.6] text-[#5C4E42] dark:text-[#C4B4A6] sm:text-[20px]">
                {activeExcerpt}
              </p>
            )
          )}

          {/* 3. Signature Substack Author Row (Avatar + Name + Date · Read Time) */}
          <div className="mt-6 flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#DFD2BC] bg-[#FFFCF6] dark:border-[#3A282E]">
              <Image
                src="/images/logo.png"
                alt={t("साहित्य निकेतन", "साहित्य निकेतन", "Sahitya Niketan")}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                {t(
                  "साहित्य निकेतन ग्रंथालय",
                  "साहित्य निकेतन पुस्तकालय",
                  "Sahitya Niketan Library"
                )}
              </p>
              <p className="text-xs font-medium text-[#7A6858] dark:text-[#B8A699]">
                {dateStr}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {readMinutes} {t("मिनिटे वाचन", "मिनट पठन", "min read")}
              </p>
            </div>
          </div>

          {/* 4. Thin Hairline Action Bar (Views on left · Share buttons on right) */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-[#E5DAC6] py-3 dark:border-[#2C1E23]">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5D51] dark:text-[#B8A699]">
              <Eye className="h-3.5 w-3.5 text-[#800020] dark:text-[#E5B869]" aria-hidden="true" />
              <span>
                {story.views || 1} {t("वाचक", "पाठक", "views")}
              </span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={shareWhatsApp}
                title="WhatsApp"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2D6C1] bg-[#FFFCF6] px-3 py-1.5 text-xs font-semibold text-[#4A4139] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#D5C2B4] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={shareFacebook}
                title="Facebook"
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#E2D6C1] bg-[#FFFCF6] p-1.5 text-[#4A4139] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#D5C2B4] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
              >
                <FacebookIcon className="h-3.5 w-3.5 fill-current" />
              </button>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2D6C1] bg-[#FFFCF6] px-3 py-1.5 text-xs font-semibold text-[#4A4139] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1C1216] dark:text-[#D5C2B4] dark:hover:border-[#E5B869] dark:hover:text-[#E5B869]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#800020] dark:text-[#E5B869]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>
                  {copied
                    ? t("कॉपी झाली", "कॉपी हुआ", "Copied")
                    : t("शेअर लिंक", "लिंक कॉपी", "Copy link")}
                </span>
              </button>
            </div>
          </div>

          {/* 5. Lead Photograph (clean full-width inside reading column) */}
          {(activeCover || editing) && (
            <figure className="relative mt-8 overflow-hidden rounded-xl border border-[#E5DAC6] bg-[#EFE6D8] dark:border-[#332228] dark:bg-[#120B0D]">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src={activeCover || "/images/real/library_vintage_books.webp"}
                  alt={activeTitle}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 720px"
                  className="object-cover"
                />
              </div>
              {editing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadCover(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white shadow-lg hover:bg-[#66001A]"
                  >
                    {uploadingCover ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>{t("मुख्य फोटो बदला", "मुख्य चित्र बदलें", "Replace Cover Photo")}</span>
                  </button>
                </div>
              )}
            </figure>
          )}

          {/* Inline Editor Toolbar (shown ONLY while super_admin / librarian edits) */}
          {editing && (
            <div className="sticky top-2 z-20 mt-8 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#DFD2BC] bg-[#FFFCF6]/95 p-2 shadow-sm backdrop-blur-md dark:border-[#332228] dark:bg-[#1A1215]/95">
              <button
                type="button"
                title="Bold"
                onClick={() => insertSnippet("**", "**", "bold")}
                className="cursor-pointer rounded-lg p-2 text-[#4A4139] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#D5C2B4] dark:hover:bg-[#26181D]"
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Italic"
                onClick={() => insertSnippet("*", "*", "italic")}
                className="cursor-pointer rounded-lg p-2 text-[#4A4139] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#D5C2B4] dark:hover:bg-[#26181D]"
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Underline"
                onClick={() => insertSnippet("<u>", "</u>", "text")}
                className="cursor-pointer rounded-lg p-2 text-[#4A4139] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#D5C2B4] dark:hover:bg-[#26181D]"
              >
                <Underline className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Quote"
                onClick={() => insertSnippet("\n\n> ", "\n\n", t("अवतरण…", "उद्धरण…", "Quote…"))}
                className="cursor-pointer rounded-lg p-2 text-[#4A4139] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#D5C2B4] dark:hover:bg-[#26181D]"
              >
                <Quote className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Link"
                onClick={() => insertSnippet("[", "](https://)", "link")}
                className="cursor-pointer rounded-lg p-2 text-[#4A4139] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#D5C2B4] dark:hover:bg-[#26181D]"
              >
                <Link2 className="h-4 w-4" />
              </button>
              <span className="mx-1 h-5 w-px bg-[#E5DAC6] dark:bg-[#332228]" />
              <button
                type="button"
                onClick={() => insertSnippet("\n\n## ", "\n\n", t("नवीन उपशीर्षक", "नया उपशीर्षक", "New heading"))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1E1915] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#FAF2E8] dark:hover:bg-[#26181D]"
              >
                <Heading2 className="h-3.5 w-3.5" />
                <span>{t("शीर्षक", "शीर्षक", "Heading")}</span>
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("\n\n", "\n\n", t("नवीन परिच्छेद येथे लिहा…", "नया अनुच्छेद यहाँ लिखें…", "Write paragraph…"))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1E1915] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#FAF2E8] dark:hover:bg-[#26181D]"
              >
                <Type className="h-3.5 w-3.5" />
                <span>{t("परिच्छेद", "पैराग्राफ", "Text")}</span>
              </button>
              <input
                ref={inlineImgInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleInsertInlineImage(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => inlineImgInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1E1915] hover:bg-[#FAF3E6] hover:text-[#800020] dark:text-[#FAF2E8] dark:hover:bg-[#26181D]"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>{t("फोटो", "चित्र", "Image")}</span>
              </button>
            </div>
          )}

          {/* 6. Clean Reading Prose */}
          {editing ? (
            <textarea
              ref={contentRef}
              rows={20}
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              className="mt-4 w-full rounded-xl border border-dashed border-[#800020]/35 bg-[#FFFCF6] p-5 text-[16px] leading-[1.88] text-[#1E1915] outline-none focus:border-solid focus:border-[#800020] dark:border-[#E5B869]/35 dark:bg-[#1A1215] dark:text-[#FAF2E8]"
              placeholder={t(
                "येथे लेख लिहा… (## शीर्षक, > अवतरण, ![नाव](url) छायाचित्र)",
                "यहाँ लेख लिखें… (## शीर्षक, > उद्धरण)",
                "Write article here… (## Heading, > Quote, ![alt](url))"
              )}
            />
          ) : (
            <div className="mt-9 space-y-6">
              {blocks.map((block) => {
                if (block.kind === "h2") {
                  return (
                    <h2
                      key={block.id}
                      id={block.id}
                      className={`${headingFont} scroll-mt-24 pt-4 text-2xl font-bold leading-[1.3] text-[#1E1915] dark:text-[#FAF2E8] sm:text-[1.9rem]`}
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.kind === "h3") {
                  return (
                    <h3
                      key={block.id}
                      id={block.id}
                      className={`${headingFont} scroll-mt-24 pt-2 text-xl font-bold leading-[1.35] text-[#1E1915] dark:text-[#FAF2E8]`}
                    >
                      {block.text}
                    </h3>
                  );
                }
                if (block.kind === "quote") {
                  return (
                    <blockquote
                      key={block.id}
                      className="border-l-[3px] border-[#800020] pl-5 text-[17px] font-medium leading-[1.8] text-[#2B1F16] dark:border-[#E5B869] dark:text-[#F5EBD8]"
                    >
                      “{renderInline(block.text)}”
                    </blockquote>
                  );
                }
                if (block.kind === "image" && block.src) {
                  return (
                    <figure key={block.id} className="my-8 overflow-hidden rounded-xl border border-[#E5DAC6] bg-[#EFE6D8] dark:border-[#332228]">
                      <div className="relative aspect-[16/10] w-full">
                        <Image
                          src={block.src}
                          alt={block.text || activeTitle}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      {block.text && (
                        <figcaption className="mx-auto max-w-none bg-[#FAF6EE] px-3 py-2 text-center text-xs text-[#6B5D51] dark:bg-[#120B0D] dark:text-[#B8A699]">
                          {block.text}
                        </figcaption>
                      )}
                    </figure>
                  );
                }
                return (
                  <p
                    key={block.id}
                    className="text-[17px] leading-[1.9] text-[#2E251E] dark:text-[#E4D8CA] sm:text-[18.5px]"
                  >
                    {renderInline(block.text)}
                  </p>
                );
              })}
            </div>
          )}

          {/* 7. Quiet Closing Footer (Substack finish) */}
          <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5DAC6] pt-6 dark:border-[#2C1E23]">
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#DFD2BC] bg-[#FFFCF6] dark:border-[#3A282E]">
                <Image
                  src="/images/logo.png"
                  alt=""
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                  {t(
                    "साहित्य निकेतन सार्वजनिक ग्रंथालय",
                    "साहित्य निकेतन सार्वजनिक पुस्तकालय",
                    "Sahitya Niketan Public Library"
                  )}
                </p>
                <p className="text-[#7A6858] dark:text-[#B8A699]">
                  {t("अंबाजोगाई · स्थापना १ ऑगस्ट १९४५", "अंबाजोगाई · स्थापना १ अगस्त १९४५", "Ambajogai · Est. 1 August 1945")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={shareWhatsApp}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#800020] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#66001A]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{t("शेअर करा", "साझा करें", "Share")}</span>
              </button>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD2BC] bg-[#FFFCF6] px-4 py-2 text-xs font-semibold text-[#1E1915] hover:border-[#800020] dark:border-[#332228] dark:bg-[#1A1215] dark:text-[#FAF2E8]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t("कॉपी झाली", "कॉपी हुआ", "Copied") : t("लिंक कॉपी", "लिंक कॉपी", "Copy link")}</span>
              </button>
            </div>
          </footer>
        </article>
      </main>
      <Footer />
    </>
  );
}
