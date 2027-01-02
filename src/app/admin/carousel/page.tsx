"use client";

import { useEffect, useState } from "react";
import {
  Edit2,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { AdminModal } from "@/components/admin/admin-modal";
import { DropzoneButton } from "@/components/admin/dropzone-button";
import { useAdminToast } from "@/components/admin/admin-toast";
import {
  createSlide,
  deleteSlide,
  getCarouselSlides,
  toggleSlideActive,
  updateSlide,
} from "@/lib/actions/carousel";
import { useAdminLanguage } from "@/context/admin-language-context";
import type { CarouselSlide } from "@/types/database";

export default function AdminCarouselPage() {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";
  const toast = useAdminToast();

  const [slides, setSlides] = useState<CarouselSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<CarouselSlide | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [heading, setHeading] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const loadSlides = async () => {
    setLoading(true);
    try {
      const data = await getCarouselSlides(false);
      setSlides((data ?? []) as CarouselSlide[]);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : isMr
            ? "स्लाइड्स लोड करता आल्या नाहीत."
            : "Failed to load slides."
      );
      setSlides([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSlides();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => {
    setEditing(null);
    setHeading("");
    setSubtitle("");
    setButtonText("");
    setButtonUrl("");
    setImageUrl("");
    setIsActive(true);
    setModalError(null);
    setShowModal(true);
  };

  const openEdit = (slide: CarouselSlide) => {
    setEditing(slide);
    setHeading(slide.title || "");
    setSubtitle(slide.subtitle || "");
    setButtonText(slide.button_text || "");
    setButtonUrl(slide.button_link || "");
    setImageUrl(slide.image_url || "");
    setIsActive(slide.is_active !== false);
    setModalError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!heading.trim() || !imageUrl.trim()) {
      setModalError(
        isMr
          ? "कृपया मथळा आणि फोटो दोन्ही द्या."
          : "Both headline and image are required."
      );
      return;
    }

    setSaving(true);
    setModalError(null);
    try {
      if (editing) {
        await updateSlide(editing.id, {
          title: heading.trim(),
          subtitle: subtitle.trim() || null,
          button_text: buttonText.trim() || null,
          button_link: buttonUrl.trim() || null,
          image_url: imageUrl.trim(),
          is_active: isActive,
        });
        toast.success(isMr ? "स्लाइड अद्ययावत केली!" : "Slide updated!");
      } else {
        await createSlide({
          title: heading.trim(),
          subtitle: subtitle.trim() || null,
          button_text: buttonText.trim() || null,
          button_link: buttonUrl.trim() || null,
          image_url: imageUrl.trim(),
          is_active: isActive,
          scheduled_at: null,
          display_order: slides.length,
        });
        toast.success(isMr ? "नवीन स्लाइड जोडली!" : "New slide added!");
      }
      setShowModal(false);
      await loadSlides();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setModalError(msg);
      toast.error(isMr ? `त्रुटी: ${msg}` : `Error: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (slide: CarouselSlide) => {
    try {
      await toggleSlideActive(slide.id, slide.is_active === false);
      toast.success(
        slide.is_active === false
          ? isMr
            ? "स्लाइड दृश्यमान केली."
            : "Slide is now visible."
          : isMr
            ? "स्लाइड लपवली."
            : "Slide hidden."
      );
      await loadSlides();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSlide(id);
      setConfirmDeleteId(null);
      toast.success(isMr ? "स्लाइड हटवली." : "Slide deleted.");
      await loadSlides();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-[#DFD4C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1915] focus:border-[#800020] focus:outline-none focus:ring-1 focus:ring-[#800020] dark:border-[#3A2A2F] dark:bg-[#1E1418] dark:text-[#FAF2E8]";
  const labelClass =
    "mb-1 block text-xs font-bold text-[#3A2D24] dark:text-[#E5D7C8]";

  return (
    <div className="min-h-screen">
      <AdminTopbar
        title={isMr ? "मुख्य बॅनर" : "Hero Carousel"}
        subtitle={
          isMr
            ? "मुखपृष्ठावरील स्लाइड्स आणि छायाचित्रे व्यवस्थापित करा"
            : "Manage homepage hero slides and banner images"
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadSlides()}
              disabled={loading}
              aria-label="Refresh"
              className="cursor-pointer rounded-xl border border-[#DFD4C4] bg-white p-2 text-[#3A2D24] hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:bg-[#22161B] dark:text-[#FAF2E8]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#800020] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#66001A] sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>{isMr ? "नवीन स्लाइड" : "Add Slide"}</span>
            </button>
          </div>
        }
      />

      <main className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2 py-20 text-[#7A6858]">
            <Loader2 className="h-7 w-7 animate-spin text-[#800020] dark:text-[#E5B869]" />
            <p className="text-xs font-semibold">
              {isMr ? "स्लाइड्स लोड होत आहेत..." : "Loading slides..."}
            </p>
          </div>
        ) : slides.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CCB8] bg-white p-14 text-center dark:border-[#3A2A2F] dark:bg-[#1C1216]">
            <Layers className="mx-auto h-10 w-10 text-[#C5A059]" />
            <p className="mt-3 text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]">
              {isMr ? "अजून कोणतीही स्लाइड नाही." : "No banner slides yet."}
            </p>
          </div>
        ) : (
          slides.map((slide, idx) => (
            <article
              key={slide.id}
              className={`flex flex-col items-start gap-4 rounded-2xl border bg-white p-4 shadow-2xs transition-colors sm:flex-row sm:items-center sm:p-5 dark:bg-[#1C1216] ${
                slide.is_active !== false
                  ? "border-[#E5DDD0] dark:border-[#2C1E23]"
                  : "border-[#E5DDD0]/60 opacity-65 dark:border-[#2C1E23]/60"
              }`}
            >
              <div className="flex shrink-0 items-center gap-3">
                <span className="w-6 text-center text-xs font-bold tabular-nums text-[#8A7968]">
                  #{idx + 1}
                </span>
                <div className="h-24 w-40 overflow-hidden rounded-xl border border-[#DFD4C4] bg-[#2A1519] sm:w-44 dark:border-[#3A2A2F]">
                  {slide.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={slide.image_url}
                      alt={slide.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-[#B8A699]">
                      No image
                    </div>
                  )}
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-marathi-heading text-base font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                    {slide.title}
                  </h3>
                  <span
                    className={
                      slide.is_active !== false
                        ? "rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                        : "rounded-full bg-[#F3ECE3] px-2.5 py-0.5 text-[11px] font-bold text-[#6B5A4D] dark:bg-[#2C1E23] dark:text-[#B8A699]"
                    }
                  >
                    {slide.is_active !== false
                      ? isMr
                        ? "सक्रिय"
                        : "Visible"
                      : isMr
                        ? "लपविलेले"
                        : "Hidden"}
                  </span>
                </div>
                {slide.subtitle && (
                  <p className="line-clamp-1 text-xs text-[#6B5A4D] dark:text-[#B8A699]">
                    {slide.subtitle}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => openEdit(slide)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD4C4] px-3 py-1.5 text-xs font-bold text-[#3A2D24] hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:text-[#FAF2E8]"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  {isMr ? "दुरुस्त" : "Edit"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggle(slide)}
                  aria-label="Toggle visibility"
                  className="cursor-pointer rounded-lg border border-[#DFD4C4] p-1.5 text-[#3A2D24] hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:text-[#FAF2E8]"
                >
                  {slide.is_active !== false ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4 text-emerald-700" />
                  )}
                </button>
                {confirmDeleteId === slide.id ? (
                  <button
                    type="button"
                    onClick={() => void handleDelete(slide.id)}
                    className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                  >
                    {isMr ? "खात्री?" : "Confirm"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(slide.id)}
                    aria-label="Delete"
                    className="cursor-pointer rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </main>

      <AdminModal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={
          editing
            ? isMr
              ? "स्लाइड दुरुस्त करा"
              : "Edit Slide"
            : isMr
              ? "नवीन स्लाइड जोडा"
              : "Add Banner Slide"
        }
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="cursor-pointer rounded-xl border border-[#DFD4C4] px-4 py-2 text-xs font-bold text-[#3A2D24] dark:border-[#3A2A2F] dark:text-[#FAF2E8]"
            >
              {isMr ? "रद्द करा" : "Cancel"}
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#800020] px-5 py-2 text-xs font-bold text-white hover:bg-[#66001A] disabled:opacity-50"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isMr ? "जतन करा" : "Save Slide"}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {modalError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {modalError}
            </div>
          )}

          <div>
            <label className={labelClass}>{isMr ? "मुख्य मथळा *" : "Headline *"}</label>
            <input value={heading} onChange={(e) => setHeading(e.target.value)} className={fieldClass} />
          </div>

          <div>
            <label className={labelClass}>{isMr ? "उपमथळा" : "Subtitle"}</label>
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={fieldClass} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{isMr ? "बटण मजकूर" : "Button Label"}</label>
              <input value={buttonText} onChange={(e) => setButtonText(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "बटण लिंक" : "Button Link"}</label>
              <input value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} placeholder="/catalogue" className={fieldClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>{isMr ? "बॅनर छायाचित्र *" : "Banner Image *"}</label>
            <DropzoneButton
              currentValue={imageUrl}
              onUploadSuccess={(url) => setImageUrl(url)}
              onClear={() => setImageUrl("")}
              title={isMr ? "बॅनर फोटो येथे ड्रॅग करा" : "Drop landscape banner photo here"}
              description={
                isMr
                  ? "फोटो अपलोड करा किंवा खाली थेट लिंक पेस्ट करा."
                  : "Upload a wide photo or paste a direct URL below."
              }
              buttonText={isMr ? "फोटो निवडा" : "Choose Image"}
            />

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#7A6858]">
                {isMr ? "ग्रंथालयाची छायाचित्रे:" : "Library Photos:"}
              </span>
              {[
                { label: isMr ? "फलक" : "Signboard", url: "/images/real/library_signboard.webp" },
                { label: isMr ? "कपाटे" : "Cupboards", url: "/images/real/library_cupboards.webp" },
                { label: isMr ? "दुर्मीळ ग्रंथ" : "Rare Books", url: "/images/real/library_vintage_books.webp" },
                { label: isMr ? "उद्घाटन फलक" : "1997 Plaque", url: "/images/real/library_inauguration_plaque.webp" },
              ].map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => setImageUrl(p.url)}
                  className="cursor-pointer rounded-md border border-[#DFD4C4] bg-[#FAF6EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#5C4E42] hover:bg-[#800020] hover:text-white dark:border-[#3A2A2F] dark:bg-[#24171C] dark:text-[#D5C2B4]"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 pt-1">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#800020]"
            />
            <span className="text-sm font-semibold">
              {isMr ? "मुखपृष्ठावर दृश्यमान ठेवा" : "Show on homepage"}
            </span>
          </label>
        </div>
      </AdminModal>
    </div>
  );
}
