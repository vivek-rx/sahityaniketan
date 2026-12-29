"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Edit2, Trash2, RefreshCw, Users } from "lucide-react";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { AdminLoader } from "@/components/admin/admin-loader";
import { AdminModal } from "@/components/admin/admin-modal";
import { DropzoneButton } from "@/components/admin/dropzone-button";
import {
  getCustomAuthorsAdmin,
  saveCustomAuthor,
  deleteCustomAuthor,
} from "@/lib/actions/authors";
import type { AuthorProfile } from "@/lib/authors";
import { useAdminLanguage } from "@/context/admin-language-context";

export default function AdminAuthorsPage() {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";

  const [authors, setAuthors] = useState<AuthorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  // Form state
  const [slug, setSlug] = useState("");
  const [nameMr, setNameMr] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [aliases, setAliases] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoCredit, setPhotoCredit] = useState("");
  const [period, setPeriod] = useState("");
  const [genres, setGenres] = useState("");
  const [bioMr, setBioMr] = useState("");
  const [bioHi, setBioHi] = useState("");
  const [bioEn, setBioEn] = useState("");
  const [accent1, setAccent1] = useState("#4A0A16");
  const [accent2, setAccent2] = useState("#8A1A2A");

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      setAuthors(await getCustomAuthorsAdmin());
    } catch (err: any) {
      setError(err?.message || (isMr ? "लेखक लोड करता आले नाहीत" : "Failed to load authors"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setSlug("");
    setNameMr("");
    setNameHi("");
    setNameEn("");
    setAliases("");
    setPhoto("");
    setPhotoCredit("");
    setPeriod("");
    setGenres("");
    setBioMr("");
    setBioHi("");
    setBioEn("");
    setAccent1("#4A0A16");
    setAccent2("#8A1A2A");
  };

  const openAdd = () => {
    setEditingSlug(null);
    resetForm();
    setError(null);
    setShowModal(true);
  };

  const openEdit = (author: AuthorProfile) => {
    setEditingSlug(author.slug);
    setSlug(author.slug);
    setNameMr(author.name?.mr || "");
    setNameHi(author.name?.hi || "");
    setNameEn(author.name?.en || "");
    setAliases((author.aliases || []).join(", "));
    setPhoto(author.photo || "");
    setPhotoCredit(author.photoCredit || "");
    setPeriod(author.period?.mr || "");
    setGenres(author.genres?.mr || "");
    setBioMr(author.bio?.mr || "");
    setBioHi(author.bio?.hi || "");
    setBioEn(author.bio?.en || "");
    setAccent1(author.accent?.[0] || "#4A0A16");
    setAccent2(author.accent?.[1] || "#8A1A2A");
    setError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!nameMr.trim()) {
      setError(isMr ? "कृपया लेखकाचे नाव (मराठी) भरा." : "Author Marathi name is required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveCustomAuthor({
        slug: slug.trim() || editingSlug || "",
        nameMr: nameMr.trim(),
        nameHi: nameHi.trim(),
        nameEn: nameEn.trim(),
        aliases,
        photo: photo.trim(),
        photoCredit: photoCredit.trim(),
        period: period.trim(),
        genres: genres.trim(),
        bioMr: bioMr.trim(),
        bioHi: bioHi.trim(),
        bioEn: bioEn.trim(),
        accent1,
        accent2,
      });
      setShowModal(false);
      await loadData();
    } catch (err: any) {
      setError(
        (isMr ? "जतन करण्यात त्रुटी: " : "Error saving author: ") +
          (err?.message || "Unknown error")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (author: AuthorProfile) => {
    if (
      !confirm(
        isMr
          ? `खात्री करा: "${author.name?.mr}" हटवायचे?`
          : `Delete author "${author.name?.en || author.slug}"?`
      )
    ) {
      return;
    }
    try {
      await deleteCustomAuthor(author.slug);
      await loadData();
    } catch (err: any) {
      setError((isMr ? "हटवताना त्रुटी: " : "Error deleting: ") + (err?.message || ""));
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#800020]";
  const labelClass = "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AdminTopbar
        title={isMr ? "लेखक व्यवस्थापन" : "Author Management"}
        subtitle={
          isMr
            ? "लेखकाचे छायाचित्र, परिचय व उपनाव जोडा — पुस्तकाच्या लेखक नावाशी जुळताच /catalogue?filter=authors वर दिसेल"
            : "Add author photo, bio and aliases — matching book authors appear under /catalogue?filter=authors"
        }
      />

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex-wrap">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              <span>{isMr ? "जोडलेले लेखक" : "Added Authors"}</span>
              <span className="text-xs font-semibold text-slate-400">({authors.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isMr
                ? "मूळ संकलित लेखक आपोआप उपलब्ध आहेत; येथे नवीन लेखक जोडा."
                : "Curated authors are built in; add new writers here."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={openAdd}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isMr ? "नवीन लेखक" : "Add Author"}</span>
            </button>
          </div>
        </div>

        {error && !showModal && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <AdminLoader />
        ) : authors.length === 0 ? (
          <div className="text-center py-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 space-y-3">
            <Users className="w-12 h-12 mx-auto text-slate-400" />
            <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">
              {isMr ? "अजून नवीन लेखक जोडलेले नाहीत" : "No custom authors yet"}
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              {isMr
                ? "पुस्तक जोडताना लेखकाचे नाव टाका आणि त्याच नावाने किंवा उपनावाने लेखक येथे जोडा."
                : "Add a book's author name and register the same name/alias here to give them a profile."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {authors.map((author) => (
              <div
                key={author.slug}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex gap-4"
              >
                <div
                  className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center text-white text-xl font-bold"
                  style={{
                    background: `linear-gradient(135deg, ${author.accent?.[0] || "#4A0A16"}, ${author.accent?.[1] || "#8A1A2A"})`,
                  }}
                >
                  {author.photo ? (
                    <Image src={author.photo} alt={author.name?.mr || author.slug} fill sizes="80px" className="object-cover" />
                  ) : (
                    <span>{author.name?.mr?.trim().charAt(0) || "ले"}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold line-clamp-1">{author.name?.mr}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {author.name?.en}
                  </p>
                  {author.period?.mr && (
                    <p className="text-[11px] text-slate-400 mt-0.5">{author.period.mr}</p>
                  )}
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {author.bio?.mr || "—"}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <button
                      onClick={() => openEdit(author)}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(author)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AdminModal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={
          editingSlug
            ? isMr
              ? "लेखक दुरुस्त करा"
              : "Edit Author"
            : isMr
              ? "नवीन लेखक जोडा"
              : "Add New Author"
        }
        size="xl"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
            >
              {isMr ? "रद्द करा" : "Cancel"}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#800020] hover:bg-[#66001A] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {saving
                ? isMr
                  ? "जतन होत आहे…"
                  : "Saving…"
                : isMr
                  ? "जतन करा"
                  : "Save Author"}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className={labelClass}>
              {isMr ? "छायाचित्र (पर्यायी)" : "Portrait (optional)"}
            </label>
            <DropzoneButton
              currentValue={photo}
              onUploadSuccess={(url) => setPhoto(url)}
              onClear={() => setPhoto("")}
              title={isMr ? "लेखकाचे छायाचित्र येथे ड्रॅग करा" : "Drop author portrait here"}
              buttonText={isMr ? "छायाचित्र निवडा" : "Select Portrait"}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{isMr ? "नाव (मराठी) *" : "Name (Marathi) *"}</label>
              <input value={nameMr} onChange={(e) => setNameMr(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "नाव (हिंदी)" : "Name (Hindi)"}</label>
              <input value={nameHi} onChange={(e) => setNameHi(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "नाव (इंग्रजी)" : "Name (English)"}</label>
              <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "Slug (रिकामे ठेवल्यास आपोआप)" : "Slug (auto if empty)"}</label>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} className={fieldClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>
                {isMr
                  ? "उपनावे / स्पेलिंग (स्वल्पविरामाने वेगळे — पुस्तकातील लेखक नावाशी जुळण्यासाठी)"
                  : "Aliases / spellings (comma separated — for matching book author names)"}
              </label>
              <input value={aliases} onChange={(e) => setAliases(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "कालावधी (उदा. १९४०–२००२)" : "Period (e.g. 1940–2002)"}</label>
              <input value={period} onChange={(e) => setPeriod(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "साहित्यप्रकार" : "Genres"}</label>
              <input value={genres} onChange={(e) => setGenres(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "छायाचित्र श्रेय" : "Photo credit"}</label>
              <input value={photoCredit} onChange={(e) => setPhotoCredit(e.target.value)} className={fieldClass} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelClass}>{isMr ? "रंग १" : "Accent 1"}</label>
                <input
                  type="color"
                  value={accent1}
                  onChange={(e) => setAccent1(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
                />
              </div>
              <div>
                <label className={labelClass}>{isMr ? "रंग २" : "Accent 2"}</label>
                <input
                  type="color"
                  value={accent2}
                  onChange={(e) => setAccent2(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <label className={labelClass}>{isMr ? "परिचय (मराठी)" : "Bio (Marathi)"}</label>
            <textarea value={bioMr} onChange={(e) => setBioMr(e.target.value)} rows={3} className={fieldClass} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{isMr ? "परिचय (हिंदी)" : "Bio (Hindi)"}</label>
              <textarea value={bioHi} onChange={(e) => setBioHi(e.target.value)} rows={2} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "परिचय (इंग्रजी)" : "Bio (English)"}</label>
              <textarea value={bioEn} onChange={(e) => setBioEn(e.target.value)} rows={2} className={fieldClass} />
            </div>
          </div>
        </div>
      </AdminModal>
    </div>
  );
}
