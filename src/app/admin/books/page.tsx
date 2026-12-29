"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Plus,
  Edit2,
  Trash2,
  RefreshCw,
  BookOpen,
  Star,
  Search,
} from "lucide-react";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { AdminLoader } from "@/components/admin/admin-loader";
import { AdminModal } from "@/components/admin/admin-modal";
import { DropzoneButton } from "@/components/admin/dropzone-button";
import {
  getBooksAdmin,
  createBook,
  updateBook,
  deleteBook,
} from "@/lib/actions/books";
import type { Book } from "@/types/database";
import { useAdminLanguage } from "@/context/admin-language-context";

const LANGUAGES = ["मराठी", "हिंदी", "इंग्रजी", "संस्कृत", "इतर"];
const AVAILABILITY = [
  { value: "available", label: "उपलब्ध / Available" },
  { value: "issued", label: "दिलेले / Issued" },
  { value: "reference_only", label: "संदर्भ / Reference only" },
];

export default function AdminBooksPage() {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [titleMarathi, setTitleMarathi] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [language, setLanguage] = useState("मराठी");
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
    } catch (err: any) {
      setError(err?.message || (isMr ? "पुस्तके लोड करता आली नाहीत" : "Failed to load books"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setTitle("");
    setTitleMarathi("");
    setAuthor("");
    setIsbn("");
    setLanguage("मराठी");
    setCategory("");
    setShelfNumber("");
    setPublicationYear("");
    setPublisher("");
    setDescription("");
    setCoverUrl("");
    setAvailability("available");
    setIsFeatured(false);
  };

  const openAdd = () => {
    setEditing(null);
    resetForm();
    setError(null);
    setShowModal(true);
  };

  const openEdit = (book: Book) => {
    setEditing(book);
    setTitle(book.title || "");
    setTitleMarathi(book.title_marathi || "");
    setAuthor(book.author || "");
    setIsbn(book.isbn || "");
    setLanguage(book.language || "मराठी");
    setCategory(book.category || "");
    setShelfNumber(book.shelf_number || "");
    setPublicationYear(book.publication_year ? String(book.publication_year) : "");
    setPublisher(book.publisher || "");
    setDescription(book.description || "");
    setCoverUrl(book.cover_url || "");
    setAvailability(book.availability || "available");
    setIsFeatured(!!book.is_featured);
    setError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !author.trim()) {
      setError(
        isMr
          ? "कृपया पुस्तकाचे नाव व लेखकाचे नाव भरा."
          : "Title and author are required."
      );
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload: any = {
        title: title.trim(),
        title_marathi: titleMarathi.trim() || null,
        author: author.trim(),
        isbn: isbn.trim() || null,
        language: language.trim() || "मराठी",
        category: category.trim() || "साहित्य",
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
      } else {
        await createBook(payload);
      }
      setShowModal(false);
      await loadData();
    } catch (err: any) {
      setError(
        (isMr ? "जतन करण्यात त्रुटी: " : "Error saving book: ") +
          (err?.message || "Unknown error")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book: Book) => {
    const label = book.title_marathi || book.title;
    if (!confirm(isMr ? `खात्री करा: "${label}" कायमचे हटवायचे?` : `Delete "${label}" permanently?`)) {
      return;
    }
    try {
      await deleteBook(book.id);
      await loadData();
    } catch (err: any) {
      setError((isMr ? "हटवताना त्रुटी: " : "Error deleting: ") + (err?.message || ""));
    }
  };

  const handleToggleFeatured = async (book: Book) => {
    try {
      await updateBook(book.id, { is_featured: !book.is_featured });
      await loadData();
    } catch (err: any) {
      setError((isMr ? "अद्ययावत करताना त्रुटी: " : "Error updating: ") + (err?.message || ""));
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#800020]";
  const labelClass =
    "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AdminTopbar
        title={isMr ? "ग्रंथ व्यवस्थापन — पुस्तके" : "Book Management"}
        subtitle={
          isMr
            ? "नवीन पुस्तके जोडा, कव्हर अपलोड करा, दुरुस्ती करा किंवा हटवा — बदल लगेच /catalogue वर दिसतात"
            : "Add, edit or delete books with covers — changes appear instantly on /catalogue"
        }
      />

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-500" />
              <span>{isMr ? "सर्व पुस्तके" : "All Books"}</span>
              <span className="text-xs font-semibold text-slate-400">
                ({books.length})
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isMr
                ? "सेव्ह केल्यावर पुस्तक ग्रंथसूची, लेखक पाने व शोधात लगेच येते."
                : "Saved books appear immediately in catalogue, authors and search."}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadData(search);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isMr ? "नाव, लेखक, ISBN…" : "Search title/author/ISBN…"}
                  className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs w-48 sm:w-56"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                {isMr ? "शोधा" : "Search"}
              </button>
            </form>
            <button
              onClick={() => loadData(search)}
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
              <span>{isMr ? "नवीन पुस्तक" : "Add Book"}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-600 dark:text-red-400 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-xs font-bold hover:underline cursor-pointer">
              {isMr ? "बंद करा" : "Dismiss"}
            </button>
          </div>
        )}

        {loading ? (
          <AdminLoader />
        ) : books.length === 0 ? (
          <div className="text-center py-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 space-y-3">
            <BookOpen className="w-12 h-12 mx-auto text-slate-400" />
            <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">
              {isMr ? "कोणतेही पुस्तक सापडले नाही" : "No books found"}
            </h3>
            <p className="text-xs text-slate-400">
              {isMr
                ? "वरील 'नवीन पुस्तक' बटणावरून पहिले पुस्तक जोडा."
                : "Click 'Add Book' above to add the first book."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map((book) => (
              <div
                key={book.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-4 flex gap-4"
              >
                <div className="relative w-20 h-28 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                  {book.cover_url ? (
                    <Image
                      src={book.cover_url}
                      alt={book.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <BookOpen className="w-7 h-7" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-[#800020] dark:text-[#E5B869] line-clamp-1">
                      {book.title_marathi || book.title}
                    </p>
                    <h4 className="text-sm font-bold line-clamp-2 leading-snug">
                      {book.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {book.author}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {book.category || "—"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {book.availability || "available"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => handleToggleFeatured(book)}
                      title="Featured"
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        book.is_featured
                          ? "text-amber-500 bg-amber-500/10"
                          : "text-slate-400 hover:text-amber-500"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${book.is_featured ? "fill-current" : ""}`} />
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(book)}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(book)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
                  : "Save Book"}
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
              {isMr ? "कव्हर फोटो (पर्यायी)" : "Cover Photo (optional)"}
            </label>
            <DropzoneButton
              currentValue={coverUrl}
              onUploadSuccess={(url) => setCoverUrl(url)}
              onClear={() => setCoverUrl("")}
              title={isMr ? "पुस्तकाचे कव्हर येथे ड्रॅग करा" : "Drop book cover here"}
              description={
                isMr
                  ? "कव्हर अपलोड करा किंवा थेट URL टाका. न दिल्यास ISBN वरून कव्हर शोधले जाईल."
                  : "Upload a cover or paste a URL. If empty, an ISBN cover is fetched automatically."
              }
              buttonText={isMr ? "कव्हर निवडा" : "Select Cover"}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>{isMr ? "शीर्षक (इंग्रजी/मुख्य) *" : "Title *"}</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "शीर्षक (मराठी)" : "Marathi Title"}</label>
              <input value={titleMarathi} onChange={(e) => setTitleMarathi(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "लेखक *" : "Author *"}</label>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder={isMr ? "उदा. शिवाजी सावंत" : "e.g. Shivaji Sawant"}
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>ISBN</label>
              <input value={isbn} onChange={(e) => setIsbn(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "भाषा" : "Language"}</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className={fieldClass}>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>{isMr ? "वर्गवारी / प्रकार" : "Category"}</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={isMr ? "उदा. कादंबरी, कविता" : "e.g. Novel, Poetry"}
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "कपाट क्रमांक" : "Shelf Number"}</label>
              <input value={shelfNumber} onChange={(e) => setShelfNumber(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "प्रकाशन वर्ष" : "Publication Year"}</label>
              <input
                type="number"
                value={publicationYear}
                onChange={(e) => setPublicationYear(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "प्रकाशक" : "Publisher"}</label>
              <input value={publisher} onChange={(e) => setPublisher(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "उपलब्धता" : "Availability"}</label>
              <select value={availability} onChange={(e) => setAvailability(e.target.value)} className={fieldClass}>
                {AVAILABILITY.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>{isMr ? "परिचय / वर्णन" : "Description"}</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className={fieldClass}
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#800020]"
            />
            <span className="text-sm font-semibold">
              {isMr ? "मुख्यपृष्ठावर विशेष म्हणून दाखवा" : "Feature on homepage"}
            </span>
          </label>
        </div>
      </AdminModal>
    </div>
  );
}
