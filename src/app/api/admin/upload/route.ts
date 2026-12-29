import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Admin media upload service.
 *
 * Two-step signed flow (preferred):
 *   1. POST JSON { action: "sign", bucket, filename, contentType, size, path? }
 *      → returns a short-lived Supabase signed upload URL.
 *   2. Client PUTs the file bytes straight to Supabase Storage.
 *
 * This keeps large phone photos/videos off Vercel's ~4.5 MB serverless request
 * limit, while the URL is only issued to an authenticated admin.
 *
 * Multipart POST is still supported as a small-file fallback. Bucket names,
 * MIME types, file sizes and paths are all validated server-side.
 */

const ALLOWED_BUCKETS = new Set(["cms-media", "library"]);
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

/** Extension is derived from the validated MIME type — never from the filename. */
const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const EXTENSION_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

// SVG is intentionally excluded: user-uploaded SVG in a public bucket can be
// abused for stored XSS / phishing.
const ALLOWED_MIME_TYPES = Object.keys(MIME_EXTENSIONS);

const ensuredBuckets = new Set<string>();

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/** Resolve a trustworthy MIME type from the client type or file extension. */
function resolveMime(rawType: string, filename: string): string | null {
  let type = (rawType || "").split(";")[0].trim().toLowerCase();
  if (type === "image/jpg") type = "image/jpeg";
  if (MIME_EXTENSIONS[type]) return type;
  if (!type || type === "application/octet-stream") {
    const ext = (filename.split(".").pop() || "").toLowerCase();
    return EXTENSION_MIME[ext] ?? null;
  }
  return null;
}

/** Portal names must match safe, predictable folders under the media bucket. */
function resolvePath(rawPath: unknown, ext: string): string {
  if (typeof rawPath === "string" && rawPath.trim()) {
    const parts = rawPath
      .replace(/\\/g, "/")
      .trim()
      .split("/")
      .filter((seg) => seg && seg !== "." && seg !== "..")
      .map((seg) => seg.replace(/[^a-zA-Z0-9._-]/g, "_"));
    if (
      parts.length >= 2 &&
      (parts[0] === "uploads" || parts[0] === "team")
    ) {
      const last = parts[parts.length - 1].replace(/\.[a-z0-9]{2,5}$/i, "");
      if (last) {
        parts[parts.length - 1] = `${last}.${ext}`;
        const joined = parts.join("/");
        if (joined.length <= 240) return joined;
      }
    }
  }
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `uploads/${now.getUTCFullYear()}/${month}/${Date.now()}_${randomUUID()
    .replace(/-/g, "")
    .slice(0, 12)}.${ext}`;
}

/** Ensure the bucket exists, is public, and enforces size + MIME limits. */
async function ensureBucket(supabase: ReturnType<typeof createAdminClient>, bucket: string) {
  if (ensuredBuckets.has(bucket)) return;
  const options = {
    public: true,
    fileSizeLimit: MAX_FILE_SIZE,
    allowedMimeTypes: ALLOWED_MIME_TYPES,
  };
  const { error: updateError } = await supabase.storage.updateBucket(bucket, options);
  if (updateError) {
    const { error: createError } = await supabase.storage.createBucket(bucket, options);
    if (createError && !/already exists/i.test(createError.message || "")) {
      throw new Error(
        `Storage bucket "${bucket}" unavailable: ${createError.message || updateError.message}`
      );
    }
  }
  ensuredBuckets.add(bucket);
}

/** Reject cross-site browser POSTs (CSRF hardening on top of SameSite cookies). */
function originAllowed(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }
  const hostHeader =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const host = hostHeader.split(",")[0].trim().toLowerCase();
  if (host && originHost === host) return true;
  try {
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    if (site && new URL(site).host.toLowerCase() === originHost) return true;
  } catch {
    // ignore malformed env URL
  }
  return false;
}

export async function POST(req: NextRequest) {
  if (!originAllowed(req)) {
    return json({ error: "Forbidden origin" }, 403);
  }

  try {
    await requireAdmin();

    const contentType = (req.headers.get("content-type") || "").toLowerCase();
    const isJson = contentType.includes("application/json");

    if (isJson) {
      return await handleSignedUpload(req);
    }
    return await handleMultipartUpload(req);
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return json({ error: err.message }, err.statusCode);
    }
    console.error("Admin upload route error:", err);
    return json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      500
    );
  }
}

async function handleSignedUpload(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const bucketRaw = String(body.bucket || "cms-media").trim();
  if (!ALLOWED_BUCKETS.has(bucketRaw)) {
    return json({ error: "Unsupported storage bucket" }, 400);
  }
  const bucket = bucketRaw;

  const filename = String(body.filename || "upload");
  const mime = resolveMime(String(body.contentType || ""), filename);
  if (!mime) {
    return json({ error: "Unsupported file type" }, 415);
  }

  const size = Number(body.size);
  if (!Number.isFinite(size) || size <= 0) {
    return json({ error: "Invalid file size" }, 400);
  }
  if (size > MAX_FILE_SIZE) {
    return json(
      { error: `File too large (max ${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB)` },
      413
    );
  }

  const ext = MIME_EXTENSIONS[mime];
  const explicitPath = typeof body.path === "string" && body.path.trim().length > 0;
  const path = resolvePath(body.path, ext);
  const upsert = explicitPath;

  const supabase = createAdminClient();
  await ensureBucket(supabase, bucket);

  let { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(path, { upsert });

  // Bucket may have been deleted after this instance cached it — recreate once.
  if (error && /bucket not found|not exist/i.test(error.message || "")) {
    ensuredBuckets.delete(bucket);
    await ensureBucket(supabase, bucket);
    ({ data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(path, { upsert }));
  }

  if (error || !data?.signedUrl) {
    console.error("Signed upload creation failed:", error);
    return json({ error: error?.message || "Could not prepare upload" }, 500);
  }

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path);
  return json({
    url: publicData.publicUrl,
    path,
    bucket,
    upload: {
      signedUrl: data.signedUrl,
      path,
      bucket,
      contentType: mime,
      upsert,
    },
  });
}

async function handleMultipartUpload(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return json({ error: "No file provided" }, 400);
  }
  if (file.size === 0) {
    return json({ error: "Uploaded file is empty" }, 400);
  }
  if (file.size > MAX_FILE_SIZE) {
    return json(
      { error: `File too large (max ${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB)` },
      413
    );
  }

  const bucketRaw = String(form.get("bucket") || "cms-media").trim();
  if (!ALLOWED_BUCKETS.has(bucketRaw)) {
    return json({ error: "Unsupported storage bucket" }, 400);
  }
  const bucket = bucketRaw;

  const mime = resolveMime(file.type, file.name);
  if (!mime) {
    return json(
      { error: `Unsupported file type: ${file.type || "unknown"}` },
      415
    );
  }

  const ext = MIME_EXTENSIONS[mime];
  const requestedPath = form.get("path");
  const explicitPath =
    typeof requestedPath === "string" && requestedPath.trim().length > 0;
  const path = resolvePath(requestedPath, ext);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const supabase = createAdminClient();
  await ensureBucket(supabase, bucket);

  let result = await supabase.storage.from(bucket).upload(path, bytes, {
    cacheControl: "3600",
    upsert: explicitPath,
    contentType: mime,
  });

  if (
    result.error &&
    /bucket not found|not exist/i.test(result.error.message || "")
  ) {
    ensuredBuckets.delete(bucket);
    await ensureBucket(supabase, bucket);
    result = await supabase.storage.from(bucket).upload(path, bytes, {
      cacheControl: "3600",
      upsert: explicitPath,
      contentType: mime,
    });
  }

  if (result.error) {
    console.error("Admin upload failed:", result.error);
    return json({ error: result.error.message || "Upload failed" }, 500);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return json({ url: data.publicUrl, path, bucket });
}
