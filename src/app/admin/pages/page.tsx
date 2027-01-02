"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FilePlus2,
  Heading,
  Image as ImageIcon,
  Loader2,
  MousePointerClick,
  Quote,
  Save,
  Trash2,
  Type,
} from "lucide-react";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { DropzoneButton } from "@/components/admin/dropzone-button";
import { useAdminToast } from "@/components/admin/admin-toast";
import { useAdminLanguage } from "@/context/admin-language-context";
import {
  deleteCustomPage,
  getCustomPages,
  upsertCustomPage,
} from "@/lib/actions/cms";
import type {
  CustomPageRecord,
  PageBlock,
  PageBlockType,
} from "@/lib/cms-types";

const BLOCK_TYPES: { type: PageBlockType; labelEn: string; labelMr: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: "heading", labelEn: "Heading", labelMr: "शीर्षक", icon: Heading },
  { type: "paragraph", labelEn: "Paragraph", labelMr: "मजकूर", icon: Type },
  { type: "image", labelEn: "Image", labelMr: "छायाचित्र", icon: ImageIcon },
  { type: "quote", labelEn: "Quote", labelMr: "अवतरण", icon: Quote },
  { type: "button", labelEn: "Button", labelMr: "बटण", icon: MousePointerClick },
];

type DraftPage = {
  id?: string;
  slug: string;
  title_mr: string;
  title_hi: string;
  title_en: string;
  subtitle_mr: string;
  subtitle_hi: string;
  subtitle_en: string;
  blocks: PageBlock[];
  is_published: boolean;
};

const EMPTY_DRAFT: DraftPage = {
  slug: "",
  title_mr: "",
  title_hi: "",
  title_en: "",
  subtitle_mr: "",
  subtitle_hi: "",
  subtitle_en: "",
  blocks: [],
  is_published: true,
};

export default function AdminPagesBuilder() {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";
  const toast = useAdminToast();

  const [pages, setPages] = useState<CustomPageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeLang, setActiveLang] = useState<"mr" | "hi" | "en">("mr");
  const [draft, setDraft] = useState<DraftPage>(EMPTY_DRAFT);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const list = await getCustomPages(true);
      setPages(list);
    } catch (e: any) {
      toast.error(e?.message || "Failed to load pages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => {
    setDraft(EMPTY_DRAFT);
    setConfirmDeleteId(null);
  };

  const selectPage = (p: CustomPageRecord) => {
    setDraft({
      id: p.id,
      slug: p.slug,
      title_mr: p.title_mr,
      title_hi: p.title_hi,
      title_en: p.title_en,
      subtitle_mr: p.subtitle_mr,
      subtitle_hi: p.subtitle_hi,
      subtitle_en: p.subtitle_en,
      blocks: Array.isArray(p.blocks) ? p.blocks : [],
      is_published: p.is_published,
    });
    setConfirmDeleteId(null);
  };

  const addBlock = (type: PageBlockType) => {
    setDraft((d) => ({
      ...d,
      blocks: [
        ...d.blocks,
        {
          id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type,
          mr: "",
          hi: "",
          en: "",
          meta: type === "button" ? "/catalogue" : "",
        },
      ],
    }));
  };

  const updateBlock = (id: string, patch: Partial<PageBlock>) => {
    setDraft((d) => ({
      ...d,
      blocks: d.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    setDraft((d) => {
      const next = [...d.blocks];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return d;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...d, blocks: next };
    });
  };

  const removeBlock = (id: string) => {
    setDraft((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }));
  };

  const handleSave = async () => {
    if (!draft.title_mr.trim() && !draft.title_en.trim()) {
      toast.error(isMr ? "कृपया पृष्ठाचे शीर्षक लिहा" : "Please enter a page title");
      return;
    }
    setSaving(true);
    try {
      const saved = await upsertCustomPage(draft);
      toast.success(
        isMr ? `पृष्ठ /p/${saved.slug} जतन झाले` : `Saved /p/${saved.slug}`
      );
      await load();
      selectPage(saved);
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: CustomPageRecord) => {
    if (confirmDeleteId !== p.id) {
      setConfirmDeleteId(p.id);
      return;
    }
    try {
      await deleteCustomPage(p.id, p.slug);
      toast.success(isMr ? "पृष्ठ हटवले" : "Page deleted");
      if (draft.id === p.id) setDraft(EMPTY_DRAFT);
      setConfirmDeleteId(null);
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E1915] dark:bg-[#120B0D] dark:text-[#FAF2E8]">
      <AdminTopbar
        title={isMr ? "पृष्ठ निर्मिती (Pages)" : "Pages Builder"}
        subtitle={
          isMr
            ? "वर्डप्रेससारखी नवीन पृष्ठे तयार करा, मजकूर/फोटो जोडा आणि प्रकाशित करा"
            : "Create, reorder, edit, and publish custom website pages just like WordPress"
        }
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
        {/* Left: Existing Pages List */}
        <aside className="space-y-3 lg:col-span-4">
          <button
            type="button"
            onClick={startNew}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#800020] px-4 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#66001A]"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>{isMr ? "नवीन पृष्ठ तयार करा" : "New Custom Page"}</span>
          </button>

          <div className="rounded-2xl border border-[#E6DDD0] bg-white p-3 dark:border-[#332228] dark:bg-[#1A1215]">
            <p className="px-2 pb-2 text-xs font-bold text-[#7A6858] dark:text-[#B8A699]">
              {isMr ? `एकूण पृष्ठे (${pages.length})` : `All Pages (${pages.length})`}
            </p>

            {loading ? (
              <div className="flex items-center justify-center py-8 text-xs text-[#7A6858]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isMr ? "लोड होत आहे…" : "Loading…"}
              </div>
            ) : pages.length === 0 ? (
              <p className="px-2 py-6 text-center text-xs text-[#7A6858] dark:text-[#B8A699]">
                {isMr
                  ? "अजून कोणतेही पृष्ठ तयार केलेले नाही."
                  : "No custom pages yet. Start by creating one."}
              </p>
            ) : (
              <ul className="space-y-1.5">
                {pages.map((p) => {
                  const selected = draft.id === p.id;
                  return (
                    <li
                      key={p.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                        selected
                          ? "border-[#800020] bg-[#FAF3E8] dark:border-[#E5B869] dark:bg-[#26181D]"
                          : "border-transparent hover:bg-[#FAF6EE] dark:hover:bg-[#22161A]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectPage(p)}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <p className="truncate text-sm font-bold">
                          {isMr ? p.title_mr : p.title_en || p.title_mr}
                        </p>
                        <p className="truncate text-[11px] text-[#7A6858] dark:text-[#B8A699]">
                          /p/{p.slug} · {p.is_published ? (isMr ? "प्रकाशित" : "Published") : isMr ? "मसुदा" : "Draft"}
                        </p>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <Link
                          href={`/p/${p.slug}`}
                          target="_blank"
                          title={isMr ? "पृष्ठ पाहा" : "View page"}
                          className="rounded-lg p-1.5 text-[#7A6858] hover:bg-white hover:text-[#800020] dark:hover:bg-[#1A1215]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          title={confirmDeleteId === p.id ? "Click again to delete" : "Delete page"}
                          className={`cursor-pointer rounded-lg p-1.5 transition-colors ${
                            confirmDeleteId === p.id
                              ? "bg-red-600 text-white"
                              : "text-[#7A6858] hover:bg-red-50 hover:text-red-700"
                          }`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Right: Block Editor */}
        <section className="space-y-5 rounded-3xl border border-[#E6DDD0] bg-white p-5 shadow-xs dark:border-[#332228] dark:bg-[#1A1215] sm:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4 dark:border-[#2C1E23]">
            <div>
              <h2 className="text-lg font-bold">
                {draft.id
                  ? isMr
                    ? "पृष्ठ संपादित करा"
                    : "Edit Page"
                  : isMr
                    ? "नवीन पृष्ठ"
                    : "Create New Page"}
              </h2>
              {draft.slug && (
                <p className="text-xs text-[#7A6858] dark:text-[#B8A699]">
                  URL: <span className="font-mono">/p/{draft.slug}</span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-full border border-[#E6DDD0] bg-[#FAF6EE] p-0.5 text-xs font-semibold dark:border-[#332228] dark:bg-[#120B0D]">
                {(["mr", "hi", "en"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setActiveLang(code)}
                    className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${
                      activeLang === code
                        ? "bg-[#800020] text-white"
                        : "text-[#5C4E42] dark:text-[#C4B4A6]"
                    }`}
                  >
                    {code === "mr" ? "मराठी" : code === "hi" ? "हिन्दी" : "EN"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#800020] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#66001A] disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span>{isMr ? "जतन करा" : "Save Page"}</span>
              </button>
            </div>
          </div>

          {/* Page Metadata */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5C4E42] dark:text-[#C4B4A6]">
                {isMr ? "पत्ता (URL Slug)" : "URL Slug (e.g. annual-report)"}
              </label>
              <input
                value={draft.slug}
                onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
                placeholder="annual-report"
                className="w-full rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] px-3.5 py-2 text-sm font-mono dark:border-[#332228] dark:bg-[#120B0D]"
              />
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={draft.is_published}
                  onChange={(e) => setDraft((d) => ({ ...d, is_published: e.target.checked }))}
                  className="h-4 w-4 accent-[#800020]"
                />
                <span>{isMr ? "सार्वजनिकरित्या प्रकाशित करा" : "Published (visible to everyone)"}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5C4E42] dark:text-[#C4B4A6]">
                {activeLang === "mr" ? "शीर्षक (मराठी)" : activeLang === "hi" ? "शीर्षक (हिन्दी)" : "Title (English)"}
              </label>
              <input
                value={draft[`title_${activeLang}`]}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, [`title_${activeLang}`]: e.target.value }))
                }
                placeholder={activeLang === "en" ? "Annual Library Report 2026" : "वार्षिक अहवाल २०२६"}
                className="w-full rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] px-3.5 py-2.5 text-base font-bold dark:border-[#332228] dark:bg-[#120B0D]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#5C4E42] dark:text-[#C4B4A6]">
                {activeLang === "mr" ? "उपशीर्षक (मराठी)" : activeLang === "hi" ? "उपशीर्षक (हिन्दी)" : "Subtitle (English)"}
              </label>
              <input
                value={draft[`subtitle_${activeLang}`]}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, [`subtitle_${activeLang}`]: e.target.value }))
                }
                className="w-full rounded-xl border border-[#DFD2BC] bg-[#FAF6EE] px-3.5 py-2 text-sm dark:border-[#332228] dark:bg-[#120B0D]"
              />
            </div>
          </div>

          {/* Add Block Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-[#C5A059]/60 bg-[#FAF6EE] p-3 dark:border-[#E5B869]/35 dark:bg-[#120B0D]">
            <span className="px-1 text-xs font-bold text-[#8C6508] dark:text-[#E5B869]">
              {isMr ? "ब्लॉक जोडा:" : "Add block:"}
            </span>
            {BLOCK_TYPES.map((bt) => {
              const Icon = bt.icon;
              return (
                <button
                  key={bt.type}
                  type="button"
                  onClick={() => addBlock(bt.type)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFD2BC] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E1915] transition-colors hover:border-[#800020] hover:text-[#800020] dark:border-[#332228] dark:bg-[#1E1418] dark:text-[#FAF2E8]"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{isMr ? bt.labelMr : bt.labelEn}</span>
                </button>
              );
            })}
          </div>

          {/* Ordered Blocks */}
          <div className="space-y-4">
            {draft.blocks.length === 0 && (
              <p className="py-8 text-center text-sm text-[#7A6858] dark:text-[#B8A699]">
                {isMr
                  ? "पृष्ठात मजकूर, छायाचित्र किंवा शीर्षक जोडण्यासाठी वरील बटणावर क्लिक करा."
                  : "Click any block button above to start building this page."}
              </p>
            )}

            {draft.blocks.map((block, idx) => (
              <div
                key={block.id}
                className="rounded-2xl border border-[#E6DDD0] bg-[#FAF6EE]/60 p-4 dark:border-[#332228] dark:bg-[#140C10]"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#800020]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#800020] dark:bg-[#E5B869]/15 dark:text-[#E5B869]">
                    {block.type}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      className="cursor-pointer rounded-lg p-1 text-[#5C4E42] hover:bg-white disabled:opacity-30 dark:hover:bg-[#1E1418]"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === draft.blocks.length - 1}
                      className="cursor-pointer rounded-lg p-1 text-[#5C4E42] hover:bg-white disabled:opacity-30 dark:hover:bg-[#1E1418]"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      className="cursor-pointer rounded-lg p-1 text-[#5C4E42] hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {block.type === "image" ? (
                  <div className="space-y-3">
                    <DropzoneButton
                      title={isMr ? "छायाचित्र अपलोड किंवा URL पेस्ट करा" : "Upload photo or paste URL"}
                      currentValue={block.mr}
                      onUploadSuccess={(url) => updateBlock(block.id, { mr: url, hi: url, en: url })}
                      onClear={() => updateBlock(block.id, { mr: "", hi: "", en: "" })}
                      bucket="cms-media"
                    />
                    {block.mr && (
                      <div className="relative aspect-[16/9] w-full max-w-md overflow-hidden rounded-xl border border-[#DFD2BC]">
                        <Image src={block.mr} alt="" fill className="object-cover" unoptimized />
                      </div>
                    )}
                    <input
                      value={block.meta || ""}
                      onChange={(e) => updateBlock(block.id, { meta: e.target.value })}
                      placeholder={isMr ? "छायाचित्र ओळ (ऐच्छिक)" : "Image caption (optional)"}
                      className="w-full rounded-xl border border-[#DFD2BC] bg-white px-3 py-2 text-xs dark:border-[#332228] dark:bg-[#1A1215]"
                    />
                  </div>
                ) : block.type === "button" ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      value={block[activeLang]}
                      onChange={(e) =>
                        updateBlock(block.id, { [activeLang]: e.target.value } as Partial<PageBlock>)
                      }
                      placeholder={isMr ? "बटण नाव" : "Button label"}
                      className="w-full rounded-xl border border-[#DFD2BC] bg-white px-3 py-2 text-sm font-semibold dark:border-[#332228] dark:bg-[#1A1215]"
                    />
                    <input
                      value={block.meta || ""}
                      onChange={(e) => updateBlock(block.id, { meta: e.target.value })}
                      placeholder="/catalogue or https://..."
                      className="w-full rounded-xl border border-[#DFD2BC] bg-white px-3 py-2 text-sm font-mono dark:border-[#332228] dark:bg-[#1A1215]"
                    />
                  </div>
                ) : (
                  <textarea
                    rows={block.type === "paragraph" ? 4 : 2}
                    value={block[activeLang]}
                    onChange={(e) =>
                      updateBlock(block.id, { [activeLang]: e.target.value } as Partial<PageBlock>)
                    }
                    placeholder={
                      block.type === "heading"
                        ? "Section heading..."
                        : block.type === "quote"
                          ? "Quote text..."
                          : "Write paragraph (basic HTML like <b>, <i>, <a> allowed)..."
                    }
                    className="w-full rounded-xl border border-[#DFD2BC] bg-white px-3.5 py-2.5 text-sm leading-relaxed dark:border-[#332228] dark:bg-[#1A1215]"
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
