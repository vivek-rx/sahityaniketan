"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/require-admin";
import { setSetting } from "./settings";
import { logAction } from "./audit";
import type { AuthorProfile, LocalizedText } from "@/lib/authors";
import type { AuthorInput } from "@/lib/author-types";

const SETTINGS_KEY = "custom_authors";

function slugify(raw: string): string {
  const s = raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return s || `author-${Date.now().toString(36)}`;
}

function localized(mr: string, hi?: string, en?: string): LocalizedText {
  const m = mr.trim();
  return { mr: m, hi: (hi || m).trim(), en: (en || m).trim() };
}

async function readAll(): Promise<AuthorProfile[]> {
  const supabase = createAdminClient() as any;
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", SETTINGS_KEY)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const value = data?.value;
  return Array.isArray(value) ? (value as AuthorProfile[]) : [];
}

export async function getCustomAuthorsAdmin(): Promise<AuthorProfile[]> {
  await requireAdmin();
  return readAll();
}

/** Public read used by the catalogue's Authors view. */
export async function getCustomAuthorsPublic(): Promise<AuthorProfile[]> {
  try {
    const supabase = createAdminClient() as any;
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", SETTINGS_KEY)
      .maybeSingle();
    if (error || !data?.value) return [];
    const value = data.value;
    return Array.isArray(value) ? (value as AuthorProfile[]) : [];
  } catch {
    return [];
  }
}

export async function saveCustomAuthor(input: AuthorInput): Promise<AuthorProfile> {
  await requireAdmin();
  const mr = (input.nameMr || "").trim();
  if (!mr) throw new Error("Author name (Marathi) is required");
  if (input.photo && !/^(https?:\/\/|\/)/i.test(input.photo.trim())) {
    throw new Error("Photo must be an uploaded URL or site path");
  }

  const slug = slugify(input.slug?.trim() || input.nameEn?.trim() || mr);
  const aliases = (input.aliases || "")
    .split(/[,\n]/)
    .map((a) => a.trim())
    .filter(Boolean);
  const en = (input.nameEn || mr).trim();
  const hi = (input.nameHi || mr).trim();
  // Always include the entered names as aliases so books match automatically.
  const profile: AuthorProfile = {
    slug,
    aliases: [...new Set([mr, hi, en, ...aliases])],
    name: { mr, hi, en },
    photo: input.photo?.trim() || undefined,
    photoCredit: input.photoCredit?.trim() || undefined,
    period: input.period?.trim()
      ? localized(input.period.trim())
      : undefined,
    genres: input.genres?.trim()
      ? localized(input.genres.trim())
      : undefined,
    bio:
      input.bioMr || input.bioHi || input.bioEn
        ? localized(input.bioMr || input.bioEn || "", input.bioHi, input.bioEn)
        : { mr: "", hi: "", en: "" },
    accent: [
      input.accent1?.trim() || "#4A0A16",
      input.accent2?.trim() || "#8A1A2A",
    ],
    rank: Number.isFinite(Number(input.rank)) && Number(input.rank) > 0
      ? Number(input.rank)
      : 500,
  };

  const current = await readAll();
  const next = current.filter((a) => a.slug !== slug);
  next.push(profile);
  await setSetting(SETTINGS_KEY, next as unknown as import("@/types/database").Json);
  await logAction("update", "author", slug, mr);
  return profile;
}

export async function deleteCustomAuthor(slug: string): Promise<void> {
  await requireAdmin();
  const current = await readAll();
  const next = current.filter((a) => a.slug !== slug);
  await setSetting(SETTINGS_KEY, next as unknown as import("@/types/database").Json);
  await logAction("delete", "author", slug);
}
