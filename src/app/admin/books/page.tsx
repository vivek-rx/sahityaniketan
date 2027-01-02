"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  BookOpen,
  Edit2,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Wand2,
} from "lucide-react";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { AdminLoader } from "@/components/admin/admin-loader";
import { AdminModal } from "@/components/admin/admin-modal";
import { DropzoneButton } from "@/components/admin/dropzone-button";
import { useAdminToast } from "@/components/admin/admin-toast";
import {
  createBook,
  deleteBook,
  getBooksAdmin,
  updateBook,
} from "@/lib/actions/books";
import type { Book } from "@/types/database";
import { useAdminLanguage } from "@/context/admin-language-context";

const LANGUAGE_OPTIONS = [
  { code: "mr", labelEn: "Marathi", labelMr: "मराठी" },
  { code: "hi", labelEn: "Hindi", labelMr: "हिंदी" },
  { code: "sa", labelEn: "Sanskrit", labelMr: "संस्कृत" },
  { code: "en", labelEn: "English", labelMr: "इंग्रजी" },
] as const;

const AVAILABILITY_OPTIONS = [
  { value: "available", labelEn: "Available", labelMr: "उपलब्ध" },
  { value: "issued", labelEn: "Issued", labelMr: "दिलेले" },
  { value: "reference_only", labelEn: "Reference only", labelMr: "केवळ संदर्भ" },
] as const;

/** Normalize legacy full-word DB values into canonical language codes. */
function toLangCode(value?: string | null): string {
  const v = (value || "").toLowerCase().trim();
  if (v === "hi" || v.includes("हिंद") || v.includes("हिन्द") || v.includes("hindi")) return "hi";
  if (v === "sa" || v.includes("संस्कृत") || v.includes("sanskrit")) return "sa";
  if (v === "en" || v.includes("इंग्र") || v.includes("english")) return "en";
  return "mr";
}

function langLabel(code: string | null | undefined, isMr: boolean): string {
  const normalized = toLangCode(code);
  const opt = LANGUAGE_OPTIONS.find((o) => o.code === normalized) || LANGUAGE_OPTIONS[0];
  return isMr ? opt.labelMr : opt.labelEn;
}

export default function AdminBooksPage() {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";
  const toast = useAdminToast();

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingCover, setFetchingCover] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [titleMarathi, setTitleMarathi] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [language, setLanguage] = useState("mr");
  const [category, setCategory] = useState("");
  const [shelfNumber, setShelfNumber] = useState("");
  const [publicationYear, setPublicationYear] = useState("");
  const [publisher, setPublisher] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [availability, setAvailability] = useState("available");
  const [isFeatured, setIsFeatured] = useState(false);

  const loadData = async (q = search) => {
    setLoading(true);
    setError(null);
    try {
      const rows = await getBooksAdmin(q);
      setBooks(rows);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isMr
            ? "पुस्तके लोड करता आली नाहीत."
            : "Failed to load books."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setTitle("");
    setTitleMarathi("");
    setAuthor("");
    setIsbn("");
    setLanguage("mr");
    setCategory("");
    setShelfNumber("");
    setPublicationYear("");
    setPublisher("");
    setDescription("");
    setCoverUrl("");
    setAvailability("available");
    setIsFeatured(false);
    setModalError(null);
  };

  const openAdd = () => {
    setEditing(null);
    resetForm();
    setShowModal(true);
  };

  const openEdit = (book: Book) => {
    setEditing(book);
    setTitle(book.title || "");
    setTitleMarathi(book.title_marathi || "");
    setAuthor(book.author || "");
    setIsbn(book.isbn || "");
    setLanguage(toLangCode(book.language));
    setCategory(book.category || "");
    setShelfNumber(book.shelf_number || "");
    setPublicationYear(book.publication_year ? String(book.publication_year) : "");
    setPublisher(book.publisher || "");
    setDescription(book.description || "");
    setCoverUrl(book.cover_url || "");
    setAvailability(book.availability || "available");
    setIsFeatured(Boolean(book.is_featured));
    setModalError(null);
    setShowModal(true);
  };

  const handleFetchCover = async () => {
    if (!isbn.trim() && !title.trim() && !titleMarathi.trim()) {
      setModalError(
        isMr
          ? "कव्हर शोधण्यासाठी आधी ISBN किंवा पुस्तकाचे नाव भरा."
          : "Enter an ISBN or book title first to fetch a cover."
      );
      return;
    }

    setFetchingCover(true);
    setModalError(null);
    try {
      const res = await fetch("/api/admin/fetch-cover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isbn: isbn.trim(),
          title: title.trim(),
          titleMarathi: titleMarathi.trim(),
          author: author.trim(),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.url) {
        const msg = isMr
          ? "इंटरनेटवर जुळणारे कव्हर सापडले नाही. कृपया फोटो अपलोड करा किंवा लिंक पेस्ट करा."
          : "No matching cover found online. Upload an image or paste a URL below.";
        setModalError(msg);
        toast.info(msg);
        return;
      }
      setCoverUrl(json.url);
      toast.success(
        isMr ? "Open Library वरून कव्हर मिळाले!" : "Cover fetched from Open Library!"
      );
    } catch {
      setModalError(
        isMr ? "कव्हर शोधताना त्रुटी आली." : "Could not reach cover API."
      );
    } finally {
      setFetchingCover(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !author.trim()) {
      setModalError(
        isMr
          ? "कृपया पुस्तकाचे नाव आणि लेखकाचे नाव भरा."
          : "Book title and author are required."
      );
      return;
    }

    setSaving(true);
    setModalError(null);
    try {
      const payload = {
        title: title.trim(),
        title_marathi: titleMarathi.trim() || null,
        author: author.trim(),
        isbn: isbn.trim() || null,
        language,
        category: category.trim() || "अभिजात कादंबरी",
        shelf_number: shelfNumber.trim() || null,
        publication_year: publicationYear ? Number(publicationYear) : null,
        publisher: publisher.trim() || null,
        description: description.trim() || null,
        cover_url: coverUrl.trim() || null,
        availability: availability as Book["availability"],
        is_featured: isFeatured,
        is_archived: false,
      };
      if (editing) {
        await updateBook(editing.id, payload);
        toast.success(isMr ? "पुस्तक अद्ययावत केले!" : "Book updated successfully!");
      } else {
        await createBook(payload as Omit<Book, "id" | "created_at" | "updated_at">);
        toast.success(isMr ? "नवीन पुस्तक जोडले!" : "New book added!");
      }
      setShowModal(false);
      await loadData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setModalError(msg);
      toast.error(isMr ? `जतन करण्यात त्रुटी: ${msg}` : `Error saving: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book: Book) => {
    try {
      await deleteBook(book.id);
      setConfirmDeleteId(null);
      toast.success(isMr ? "पुस्तक हटवले." : "Book deleted.");
      await loadData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(isMr ? `हटवताना त्रुटी: ${msg}` : `Error deleting: ${msg}`);
    }
  };

  const handleToggleFeatured = async (book: Book) => {
    try {
      await updateBook(book.id, { is_featured: !book.is_featured });
      toast.success(
        book.is_featured
          ? isMr
            ? "विशेष यादीतून काढले."
            : "Removed from featured."
          : isMr
            ? "विशेष यादीत जोडले!"
            : "Marked as featured!"
      );
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-[#DFD4C4] bg-white px-3.5 py-2.5 text-sm text-[#1E1915] focus:border-[#800020] focus:outline-none focus:ring-1 focus:ring-[#800020] dark:border-[#3A2A2F] dark:bg-[#1E1418] dark:text-[#FAF2E8]";
  const labelClass =
    "mb-1 block text-xs font-bold text-[#3A2D24] dark:text-[#E5D7C8]";

  return (
    <div className="min-h-screen">
      <AdminTopbar
        title={isMr ? "पुस्तके" : "Books"}
        subtitle={
          isMr
            ? "पुस्तके जोडा, अद्ययावत करा किंवा इंटरनेटवरून कव्हर आणा"
            : "Add, edit books, and fetch covers directly from Open Library"
        }
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#800020] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#66001A] sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>{isMr ? "नवीन पुस्तक" : "Add Book"}</span>
          </button>
        }
      />

      <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Search & Refresh Bar */}
        <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-2xs dark:border-[#2C1E23] dark:bg-[#1C1216] sm:flex-row sm:items-center">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadData(search);
            }}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7968]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isMr ? "पुस्तक, लेखक किंवा ISBN शोधा..." : "Search title, author, or ISBN..."}
                className="w-full rounded-xl border border-[#DFD4C4] bg-[#FAF6EE] py-2 pl-9 pr-3 text-sm text-[#1E1915] focus:border-[#800020] focus:bg-white focus:outline-none dark:border-[#3A2A2F] dark:bg-[#24171C] dark:text-[#FAF2E8]"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-xl border border-[#DFD4C4] bg-white px-4 py-2 text-xs font-bold text-[#3A2D24] hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:bg-[#22161B] dark:text-[#FAF2E8]"
            >
              {isMr ? "शोधा" : "Search"}
            </button>
          </form>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs font-semibold text-[#6B5A4D] dark:text-[#B8A699]">
              {books.length} {isMr ? "पुस्तके" : "books"}
            </span>
            <button
              type="button"
              onClick={() => void loadData(search)}
              disabled={loading}
              className="cursor-pointer rounded-xl border border-[#DFD4C4] bg-white p-2 text-[#3A2D24] hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:bg-[#22161B] dark:text-[#FAF2E8]"
              aria-label="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <AdminLoader />
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CCB8] bg-white p-14 text-center dark:border-[#3A2A2F] dark:bg-[#1C1216]">
            <BookOpen className="mx-auto h-10 w-10 text-[#C5A059]" />
            <p className="mt-3 text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]">
              {isMr ? "कोणतेही पुस्तक सापडले नाही." : "No books found."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <article
                key={book.id}
                className="flex gap-4 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-2xs transition-colors hover:border-[#C5A059]/80 dark:border-[#2C1E23] dark:bg-[#1C1216]"
              >
                <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E5DDD0] bg-[#FAF4E8] dark:border-[#3A2A2F] dark:bg-[#27191E]">
                  {book.cover_url ? (
                    <Image
                      src={book.cover_url}
                      alt={book.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#B8A699]">
                      <BookOpen className="h-6 w-6" />
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <h3 className="line-clamp-1 font-marathi-heading text-sm font-extrabold text-[#1E1915] dark:text-[#FAF2E8]">
                      {isMr ? book.title_marathi || book.title : book.title}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#6B5A4D] dark:text-[#B8A699]">
                      {book.author}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#FAF4E8] px-2 py-0.5 text-[10px] font-bold text-[#800020] dark:bg-[#27191E] dark:text-[#E5B869]">
                        {langLabel(book.language, isMr)}
                      </span>
                      {book.publication_year && (
                        <span className="rounded-full bg-[#F3ECE3] px-2 py-0.5 text-[10px] font-semibold text-[#5C4E42] dark:bg-[#2C1E23] dark:text-[#D5C2B4]">
                          {book.publication_year}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#EFE7D8] pt-2 dark:border-[#2C1E23]">
                    <button
                      type="button"
                      onClick={() => void handleToggleFeatured(book)}
                      aria-label="Toggle featured"
                      className={
                        book.is_featured
                          ? "cursor-pointer rounded-lg bg-amber-50 p-1.5 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
                          : "cursor-pointer rounded-lg p-1.5 text-[#A99888] hover:text-amber-600"
                      }
                    >
                      <Star className={`h-4 w-4 ${book.is_featured ? "fill-current" : ""}`} />
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(book)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#3A2D24] hover:bg-[#F3ECE3] dark:text-[#FAF2E8] dark:hover:bg-[#2C1E23]"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        {isMr ? "दुरुस्त" : "Edit"}
                      </button>

                      {confirmDeleteId === book.id ? (
                        <button
                          type="button"
                          onClick={() => void handleDelete(book)}
                          className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                        >
                          {isMr ? "खात्री?" : "Confirm"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(book.id)}
                          aria-label="Delete"
                          className="cursor-pointer rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <AdminModal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={
          editing
            ? isMr
              ? "पुस्तक दुरुस्त करा"
              : "Edit Book"
            : isMr
              ? "नवीन पुस्तक जोडा"
              : "Add New Book"
        }
        size="xl"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="cursor-pointer rounded-xl border border-[#DFD4C4] px-4 py-2 text-xs font-bold text-[#3A2D24] hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:text-[#FAF2E8]"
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
              <span>{isMr ? "जतन करा" : "Save Book"}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {modalError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {modalError}
            </div>
          )}

          {/* Cover Section with One-Click Internet Fetch */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className={labelClass}>
                {isMr ? "पुस्तकाचे कव्हर" : "Book Cover"}
              </label>
              <button
                type="button"
                onClick={() => void handleFetchCover()}
                disabled={fetchingCover}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C5A059]/60 bg-[#FAF4E8] px-3 py-1.5 text-xs font-bold text-[#6E1220] transition-colors hover:bg-[#F0E4CA] disabled:opacity-50 dark:bg-[#2A1B20] dark:text-[#E5B869]"
              >
                {fetchingCover ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                <span>
                  {fetchingCover
                    ? isMr
                      ? "शोधत आहे..."
                      : "Searching..."
                    : isMr
                      ? "इंटरनेटवरून कव्हर आणा"
                      : "Fetch Cover from Internet"}
                </span>
              </button>
            </div>

            <DropzoneButton
              currentValue={coverUrl}
              onUploadSuccess={(url) => setCoverUrl(url)}
              onClear={() => setCoverUrl("")}
              title={isMr ? "कव्हर येथे ड्रॅग करा" : "Drop book cover here"}
              description={
                isMr
                  ? "फोटो अपलोड करा, खाली लिंक पेस्ट करा, किंवा वरील बटणाने Open Library वरून कव्हर आणा."
                  : "Upload a cover, paste a URL below, or click Fetch Cover to search Open Library."
              }
              buttonText={isMr ? "कव्हर निवडा" : "Choose Cover"}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{isMr ? "मुख्य शीर्षक *" : "Title *"}</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "मराठी शीर्षक" : "Marathi Title"}</label>
              <input value={titleMarathi} onChange={(e) => setTitleMarathi(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "लेखक *" : "Author *"}</label>
              <input value={author} onChange={(e) => setAuthor(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>ISBN</label>
              <input value={isbn} onChange={(e) => setIsbn(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "भाषा" : "Language"}</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className={fieldClass}>
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {isMr ? opt.labelMr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>{isMr ? "प्रकार / विभाग" : "Category"}</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "कपाट क्रमांक" : "Shelf Number"}</label>
              <input value={shelfNumber} onChange={(e) => setShelfNumber(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "प्रकाशन वर्ष" : "Publication Year"}</label>
              <input type="number" value={publicationYear} onChange={(e) => setPublicationYear(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "प्रकाशक" : "Publisher"}</label>
              <input value={publisher} onChange={(e) => setPublisher(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "उपलब्धता" : "Availability"}</label>
              <select value={availability} onChange={(e) => setAvailability(e.target.value)} className={fieldClass}>
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {isMr ? opt.labelMr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>{isMr ? "परिचय" : "Description"}</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={fieldClass} />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#800020]"
            />
            <span className="text-sm font-semibold">
              {isMr ? "विशेष यादीत दाखवा" : "Feature this book on the homepage"}
            </span>
          </label>
        </div>
      </AdminModal>
    </div>
  );
}
