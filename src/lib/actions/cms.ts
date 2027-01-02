"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole, getCurrentAdminOptional } from "@/lib/auth/require-admin";
import { logAction } from "./audit";
import {
  overrideMapKey,
  type ContentKind,
  type ContentLang,
  type ContentOverrideMap,
  type ContentOverrideRow,
  type CustomPageRecord,
  type PageBlock,
} from "@/lib/cms-types";

const EDIT_ROLES = ["super_admin", "librarian"] as const;

/**
 * Lightweight strict allowlist HTML sanitizer for Word-style inline rich text.
 * Strips scripts, event handlers, styles, iframes, and unsafe href schemes.
 */
function sanitizeRichHtml(raw: string): string {
  if (!raw) return "";
  let s = raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  // Keep only safe Word-like formatting tags
  s = s.replace(/<\/?([a-z0-9-]+)([^>]*)>/gi, (full, tagName: string, attrs: string) => {
    const tag = tagName.toLowerCase();
    const isClose = full.startsWith("</");
    const allowed = new Set(["b", "strong", "i", "em", "u", "s", "br", "p", "ul", "ol", "li", "a", "span", "div"]);
    if (!allowed.has(tag)) return "";
    if (isClose) return `</${tag}>`;
    if (tag === "br") return "<br />";
    if (tag === "a") {
      const m = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = (m?.[1] || m?.[2] || m?.[3] || "").trim();
      const safe =
        href.startsWith("https://") ||
        href.startsWith("http://") ||
        href.startsWith("/") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:");
      if (!safe) return "<a>";
      const escaped = href.replace(/"/g, "&quot;");
      const target = href.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${escaped}"${target} class="underline underline-offset-2 text-[#800020] dark:text-[#E5B869]">`;
    }
    return `<${tag}>`;
  });

  return s.trim();
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  throw new Error("Invalid image URL. Must start with https://, http://, or /");
}

function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Public read — returns empty map cleanly if the SQL migration hasn't run yet. */
export async function getContentOverrides(): Promise<ContentOverrideMap> {
  try {
    const supabase = (await createClient()) as any;
    const { data, error } = await supabase
      .from("site_content_overrides")
      .select("content_key, lang, kind, value, previous_value");
    if (error || !data) return {};
    const map: ContentOverrideMap = {};
    for (const row of data as ContentOverrideRow[]) {
      map[overrideMapKey(row.content_key, row.lang)] = {
        kind: row.kind,
        value: row.value,
        previousValue: row.previous_value,
      };
    }
    return map;
  } catch {
    return {};
  }
}

/** Check whether the current visitor can use the live inline editor. */
export async function getLiveEditorSession(): Promise<{
  canEdit: boolean;
  email: string | null;
  name: string | null;
  role: string | null;
}> {
  const admin = await getCurrentAdminOptional();
  if (!admin || !EDIT_ROLES.includes(admin.role as any)) {
    return { canEdit: false, email: null, name: null, role: null };
  }
  return {
    canEdit: true,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  };
}

/** Batch save inline edits from the Word-style live editor toolbar. */
export async function saveContentOverridesBatch(
  entries: Array<{
    contentKey: string;
    lang: ContentLang;
    kind: ContentKind;
    value: string;
  }>
): Promise<{ saved: number }> {
  const { admin } = await requireRole([...EDIT_ROLES]);
  if (!entries.length) return { saved: 0 };

  const supabase = createAdminClient() as any;

  // Fetch existing values so previous_value supports one-click undo/restore
  const keys = Array.from(new Set(entries.map((e) => e.contentKey)));
  const { data: existingRows } = await supabase
    .from("site_content_overrides")
    .select("content_key, lang, value")
    .in("content_key", keys);

  const prevMap = new Map<string, string>();
  for (const r of existingRows || []) {
    prevMap.set(overrideMapKey(r.content_key, r.lang), r.value);
  }

  const rows = entries.map((e) => {
    const cleanValue =
      e.kind === "image"
        ? sanitizeImageUrl(e.value)
        : e.kind === "html"
          ? sanitizeRichHtml(e.value)
          : e.value.trim();

    return {
      content_key: e.contentKey.slice(0, 180),
      lang: e.lang,
      kind: e.kind,
      value: cleanValue,
      previous_value: prevMap.get(overrideMapKey(e.contentKey, e.lang)) ?? null,
      updated_by: admin.email,
      updated_at: new Date().toISOString(),
    };
  });

  const { error } = await supabase
    .from("site_content_overrides")
    .upsert(rows, { onConflict: "content_key,lang" });

  if (error) {
    throw new Error(
      error.code === "PGRST205"
        ? "Database table site_content_overrides is missing. Please run supabase/migrations/20261230_live_cms_and_pages.sql in Supabase SQL Editor."
        : error.message
    );
  }

  await logAction("update", "site_content", `${rows.length} block(s)`, admin.email);
  revalidatePath("/", "layout");
  return { saved: rows.length };
}

/** Restore the previous version of an edited content block. */
export async function restoreContentOverride(
  contentKey: string,
  lang: ContentLang
): Promise<string | null> {
  const { admin } = await requireRole([...EDIT_ROLES]);
  const supabase = createAdminClient() as any;

  const { data, error } = await supabase
    .from("site_content_overrides")
    .select("value, previous_value")
    .eq("content_key", contentKey)
    .eq("lang", lang)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data || data.previous_value === null) {
    // If no previous version exists, remove override to revert to default
    await supabase
      .from("site_content_overrides")
      .delete()
      .eq("content_key", contentKey)
      .eq("lang", lang);
    revalidatePath("/", "layout");
    return null;
  }

  const { error: upErr } = await supabase
    .from("site_content_overrides")
    .update({
      value: data.previous_value,
      previous_value: data.value,
      updated_by: admin.email,
      updated_at: new Date().toISOString(),
    })
    .eq("content_key", contentKey)
    .eq("lang", lang);

  if (upErr) throw new Error(upErr.message);
  await logAction("update", "site_content_restore", `${lang}:${contentKey}`, admin.email);
  revalidatePath("/", "layout");
  return data.previous_value;
}

/** Reset an override back to the built-in default copy/image. */
export async function resetContentOverride(
  contentKey: string,
  lang: ContentLang
): Promise<void> {
  const { admin } = await requireRole([...EDIT_ROLES]);
  const supabase = createAdminClient() as any;
  const { error } = await supabase
    .from("site_content_overrides")
    .delete()
    .eq("content_key", contentKey)
    .eq("lang", lang);
  if (error) throw new Error(error.message);
  await logAction("delete", "site_content_reset", `${lang}:${contentKey}`, admin.email);
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------
// Custom WordPress-style Pages Builder (/admin/pages -> /p/[slug])
// ------------------------------------------------------------------

export async function getCustomPages(includeDrafts = false): Promise<CustomPageRecord[]> {
  try {
    if (includeDrafts) {
      await requireRole([...EDIT_ROLES]);
      const adminClient = createAdminClient() as any;
      const { data, error } = await adminClient
        .from("custom_pages")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) {
        if (error.code === "PGRST205") return [];
        throw new Error(error.message);
      }
      return (data || []) as CustomPageRecord[];
    }
    const supabase = (await createClient()) as any;
    const { data, error } = await supabase
      .from("custom_pages")
      .select("*")
      .eq("is_published", true)
      .order("updated_at", { ascending: false });
    if (error || !data) return [];
    return data as CustomPageRecord[];
  } catch {
    return [];
  }
}

export async function getCustomPageBySlug(slug: string): Promise<CustomPageRecord | null> {
  const clean = normalizeSlug(slug);
  if (!clean) return null;
  try {
    const admin = await getCurrentAdminOptional();
    const canPreview = Boolean(admin && EDIT_ROLES.includes(admin.role as any));
    const client = (canPreview ? createAdminClient() : await createClient()) as any;
    let query = client.from("custom_pages").select("*").eq("slug", clean);
    if (!canPreview) query = query.eq("is_published", true);
    const { data, error } = await query.maybeSingle();
    if (error || !data) return null;
    return data as CustomPageRecord;
  } catch {
    return null;
  }
}

export async function upsertCustomPage(input: {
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
}): Promise<CustomPageRecord> {
  const { admin } = await requireRole([...EDIT_ROLES]);
  const slug = normalizeSlug(input.slug || input.title_en || input.title_mr);
  if (!slug) throw new Error("Please enter a valid page URL slug (e.g. annual-report).");
  if (!input.title_mr.trim() && !input.title_en.trim()) {
    throw new Error("Please enter a page title.");
  }

  const sanitizedBlocks: PageBlock[] = (input.blocks || []).map((b) => ({
    id: b.id || crypto.randomUUID(),
    type: b.type,
    mr: b.type === "paragraph" ? sanitizeRichHtml(b.mr) : b.type === "image" ? sanitizeImageUrl(b.mr) : (b.mr || "").trim(),
    hi: b.type === "paragraph" ? sanitizeRichHtml(b.hi) : b.type === "image" ? sanitizeImageUrl(b.hi || b.mr) : (b.hi || "").trim(),
    en: b.type === "paragraph" ? sanitizeRichHtml(b.en) : b.type === "image" ? sanitizeImageUrl(b.en || b.mr) : (b.en || "").trim(),
    meta: (b.meta || "").trim(),
  }));

  const payload = {
    slug,
    title_mr: input.title_mr.trim() || input.title_en.trim(),
    title_hi: input.title_hi.trim(),
    title_en: input.title_en.trim(),
    subtitle_mr: input.subtitle_mr.trim(),
    subtitle_hi: input.subtitle_hi.trim(),
    subtitle_en: input.subtitle_en.trim(),
    blocks: sanitizedBlocks,
    is_published: Boolean(input.is_published),
    updated_by: admin.email,
    updated_at: new Date().toISOString(),
  };

  const supabase = createAdminClient() as any;
  const query = input.id
    ? supabase.from("custom_pages").update(payload).eq("id", input.id).select("*").single()
    : supabase
        .from("custom_pages")
        .insert({ ...payload, created_by: admin.email })
        .select("*")
        .single();

  const { data, error } = await query;
  if (error) {
    throw new Error(
      error.code === "PGRST205"
        ? "Database table custom_pages is missing. Please run supabase/migrations/20261230_live_cms_and_pages.sql in Supabase SQL Editor."
        : error.message
    );
  }

  await logAction(input.id ? "update" : "create", "custom_page", slug, admin.email);
  revalidatePath(`/p/${slug}`);
  revalidatePath("/admin/pages");
  return data as CustomPageRecord;
}

export async function deleteCustomPage(id: string, slug: string): Promise<void> {
  const { admin } = await requireRole([...EDIT_ROLES]);
  const supabase = createAdminClient() as any;
  const { error } = await supabase.from("custom_pages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAction("delete", "custom_page", slug, admin.email);
  revalidatePath(`/p/${slug}`);
  revalidatePath("/admin/pages");
}
