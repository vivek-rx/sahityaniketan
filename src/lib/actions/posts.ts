"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { logAction } from "./audit";
import type { Post } from "@/types/database";

/**
 * Public listing (no auth). Uses the cookie-free anon client so pages that
 * render this can remain static + ISR (the cookie-bound client would force
 * dynamic rendering). Row visibility follows RLS.
 */
export async function getPosts(status?: string) {
  const supabase = createPublicClient() as any;
  let query = supabase.from("posts").select("*").order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Admin-only listing across every status — service role, guarded. */
export async function getAllPostsAdmin() {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getPublishedPosts(limit = 20) {
  const supabase = createPublicClient() as any;
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Read-only metadata fetch (does NOT increment view counter). */
export async function getPostMetaBySlug(slug: string) {
  const supabase = createPublicClient() as any;
  const { data, error } = await supabase
    .from("posts")
    .select("id, title, slug, excerpt, thumbnail_url, category, published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error || !data) return null;
  return data as Pick<
    Post,
    "id" | "title" | "slug" | "excerpt" | "thumbnail_url" | "category" | "published_at"
  >;
}

export async function getPostBySlug(slug: string) {
  const supabase = createPublicClient() as any;
  // maybeSingle() — a missing/unpublished slug is a normal 404, not a server
  // error; .single() would throw PGRST116 and render a 500 for the visitor.
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const postData = data as any;
  // Increment view count
  await (createAdminClient() as any).from("posts").update({ views: (postData?.views ?? 0) + 1 }).eq("id", postData.id);
  return postData as Post;
}

export async function createPost(input: Omit<Post, "id" | "created_at" | "updated_at">) {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  // Auto-generate slug from title if not provided
  if (!input.slug) {
    input.slug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80) + "-" + Date.now();
  }
  if (input.status === "published" && !input.published_at) {
    input.published_at = new Date().toISOString();
  }
  const { data, error } = await supabase.from("posts").insert(input).select().single();
  if (error) throw new Error(error.message);
  const row = data as any;
  await logAction("create", "post", row.id, row.title);
  return row as Post;
}

export async function updatePost(id: string, input: Partial<Post>) {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  if (input.status === "published" && !input.published_at) {
    input.published_at = new Date().toISOString();
  }
  const { data, error } = await supabase.from("posts").update(input).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  const row = data as any;
  await logAction("update", "post", id, row.title);
  return row as Post;
}

export async function publishPost(id: string) {
  return updatePost(id, { status: "published", published_at: new Date().toISOString() });
}

export async function archivePost(id: string) {
  return updatePost(id, { status: "archived" });
}

export async function deletePost(id: string) {
  await requireAdmin();
  const supabase = createAdminClient() as any;
  const post = await supabase.from("posts").select("title").eq("id", id).single();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  const postData = post.data as any;
  await logAction("delete", "post", id, postData?.title ?? id);
}

export async function togglePinPost(id: string, pinned: boolean) {
  return updatePost(id, { is_pinned: pinned });
}
