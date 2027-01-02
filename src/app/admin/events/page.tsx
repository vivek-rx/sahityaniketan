"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  Edit2,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { AdminModal } from "@/components/admin/admin-modal";
import { DropzoneButton } from "@/components/admin/dropzone-button";
import { useAdminToast } from "@/components/admin/admin-toast";
import {
  createEvent,
  deleteEvent,
  getEvents,
  updateEvent,
} from "@/lib/actions/events";
import { useAdminLanguage } from "@/context/admin-language-context";
import type { Event } from "@/types/database";

export default function AdminEventsPage() {
  const { lang } = useAdminLanguage();
  const isMr = lang === "mr";
  const toast = useAdminToast();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [titleMarathi, setTitleMarathi] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await getEvents(false);
      setEvents((data ?? []) as Event[]);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : isMr
            ? "कार्यक्रम लोड करता आले नाहीत."
            : "Failed to load events."
      );
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setTitleMarathi("");
    setEventDate(new Date().toISOString().split("T")[0]);
    setEventTime("");
    setLocation(isMr ? "साहित्य निकेतन सभागृह, अंबाजोगाई" : "Sahitya Niketan Hall, Ambajogai");
    setDescription("");
    setImageUrl("");
    setIsFeatured(false);
    setModalError(null);
    setShowModal(true);
  };

  const openEdit = (evt: Event) => {
    setEditing(evt);
    setTitle(evt.title || "");
    setTitleMarathi(evt.title_marathi || "");
    setEventDate(evt.event_date || "");
    setEventTime(evt.event_time || "");
    setLocation(evt.location || "");
    setDescription(evt.description || "");
    setImageUrl(evt.image_url || evt.banner_url || "");
    setIsFeatured(Boolean(evt.is_featured));
    setModalError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !eventDate.trim()) {
      setModalError(
        isMr
          ? "कृपया कार्यक्रमाचे नाव आणि तारीख भरा."
          : "Event title and date are required."
      );
      return;
    }

    setSaving(true);
    setModalError(null);
    try {
      const payload = {
        title: title.trim(),
        title_marathi: titleMarathi.trim() || null,
        event_date: eventDate,
        event_time: eventTime.trim() || null,
        location: location.trim() || null,
        description: description.trim() || null,
        image_url: imageUrl.trim() || null,
        is_featured: isFeatured,
        is_archived: false,
      };
      if (editing) {
        await updateEvent(editing.id, payload);
        toast.success(isMr ? "कार्यक्रम अद्ययावत केला!" : "Event updated!");
      } else {
        await createEvent(payload as Omit<Event, "id" | "created_at" | "updated_at">);
        toast.success(isMr ? "नवीन कार्यक्रम जोडला!" : "New event added!");
      }
      setShowModal(false);
      await loadEvents();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setModalError(msg);
      toast.error(isMr ? `त्रुटी: ${msg}` : `Error: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id);
      setConfirmDeleteId(null);
      toast.success(isMr ? "कार्यक्रम हटवला." : "Event deleted.");
      await loadEvents();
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
        title={isMr ? "कार्यक्रम" : "Events"}
        subtitle={
          isMr
            ? "सांस्कृतिक कार्यक्रम, व्याख्याने आणि कार्यक्रमांचे फोटो जोडा"
            : "Manage library lectures, gatherings, and event photos"
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadEvents()}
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
              <span>{isMr ? "नवीन कार्यक्रम" : "Add Event"}</span>
            </button>
          </div>
        }
      />

      <main className="mx-auto max-w-6xl space-y-4 p-4 sm:p-6 lg:p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2 py-20 text-[#7A6858]">
            <Loader2 className="h-7 w-7 animate-spin text-[#800020] dark:text-[#E5B869]" />
            <p className="text-xs font-semibold">
              {isMr ? "कार्यक्रम लोड होत आहेत..." : "Loading events..."}
            </p>
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CCB8] bg-white p-14 text-center dark:border-[#3A2A2F] dark:bg-[#1C1216]">
            <Calendar className="mx-auto h-10 w-10 text-[#C5A059]" />
            <p className="mt-3 text-sm font-bold text-[#1E1915] dark:text-[#FAF2E8]">
              {isMr ? "अजून कोणताही कार्यक्रम नाही." : "No events yet."}
            </p>
            <button
              type="button"
              onClick={openAdd}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#800020] px-4 py-2 text-xs font-bold text-white hover:bg-[#66001A]"
            >
              <Plus className="h-3.5 w-3.5" />
              {isMr ? "पहिला कार्यक्रम जोडा" : "Add your first event"}
            </button>
          </div>
        ) : (
          events.map((evt) => {
            const img = evt.image_url || evt.banner_url;
            return (
              <article
                key={evt.id}
                className="flex flex-col items-start gap-4 rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5 dark:border-[#2C1E23] dark:bg-[#1C1216]"
              >
                <div className="h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-[#DFD4C4] bg-[#FAF4E8] dark:border-[#3A2A2F] dark:bg-[#27191E]">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={evt.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#C5A059]">
                      <Calendar className="h-6 w-6" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-marathi-heading text-base font-bold text-[#1E1915] dark:text-[#FAF2E8]">
                    {isMr ? evt.title_marathi || evt.title : evt.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B5A4D] dark:text-[#B8A699]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#800020] dark:text-[#E5B869]" />
                      {evt.event_date}
                    </span>
                    {evt.event_time && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {evt.event_time}
                      </span>
                    )}
                    {evt.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {evt.location}
                      </span>
                    )}
                  </div>
                  {evt.description && (
                    <p className="line-clamp-2 text-xs text-[#6B5A4D] dark:text-[#B8A699]">
                      {evt.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => openEdit(evt)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DFD4C4] px-3 py-1.5 text-xs font-bold text-[#3A2D24] hover:bg-[#F3ECE3] dark:border-[#3A2A2F] dark:text-[#FAF2E8]"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    {isMr ? "दुरुस्त" : "Edit"}
                  </button>
                  {confirmDeleteId === evt.id ? (
                    <button
                      type="button"
                      onClick={() => void handleDelete(evt.id)}
                      className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                    >
                      {isMr ? "खात्री?" : "Confirm"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(evt.id)}
                      aria-label="Delete"
                      className="cursor-pointer rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </main>

      <AdminModal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={
          editing
            ? isMr
              ? "कार्यक्रम दुरुस्त करा"
              : "Edit Event"
            : isMr
              ? "नवीन कार्यक्रम जोडा"
              : "Add New Event"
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
              <span>{isMr ? "जतन करा" : "Save Event"}</span>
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
            <label className={labelClass}>{isMr ? "कार्यक्रमाचा फोटो" : "Event Photo"}</label>
            <DropzoneButton
              currentValue={imageUrl}
              onUploadSuccess={(url) => setImageUrl(url)}
              onClear={() => setImageUrl("")}
              title={isMr ? "कार्यक्रमाचा फोटो येथे ड्रॅग करा" : "Drop event photo here"}
              buttonText={isMr ? "फोटो निवडा" : "Choose Photo"}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{isMr ? "शीर्षक (मुख्य) *" : "Title *"}</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "मराठी शीर्षक" : "Marathi Title"}</label>
              <input value={titleMarathi} onChange={(e) => setTitleMarathi(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "तारीख *" : "Date *"}</label>
              <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>{isMr ? "वेळ" : "Time"}</label>
              <input value={eventTime} onChange={(e) => setEventTime(e.target.value)} placeholder={isMr ? "सकाळी १०:०० वा." : "10:00 AM"} className={fieldClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>{isMr ? "ठिकाण" : "Location"}</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className={fieldClass} />
          </div>

          <div>
            <label className={labelClass}>{isMr ? "सविस्तर माहिती" : "Description"}</label>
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
              {isMr ? "विशेष कार्यक्रम म्हणून दाखवा" : "Highlight as featured event"}
            </span>
          </label>
        </div>
      </AdminModal>
    </div>
  );
}
