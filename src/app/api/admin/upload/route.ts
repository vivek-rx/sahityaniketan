import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED_BUCKETS = new Set(["cms-media", "library", "images"]);
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const ALLOWED_MIME = /^(image\/(jpeg|png|webp|gif|svg\+xml|avif)|video\/(mp4|webm|quicktime))$/i;

function sanitizePath(raw: string): string {
  const cleaned = raw
    .replace(/\\/g, "/")
    .split("/")
    .filter((seg) => seg && seg !== "." && seg !== "..")
    .map((seg) => seg.replace(/[^a-zA-Z0-9._-]/g, "_"))
    .join("/");
  return cleaned.slice(0, 240);
}

function extensionFor(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  const fromType = file.type.split("/").pop()?.replace("+xml", "")?.replace("quicktime", "mov");
  return fromType || "bin";
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size === 0) {
      return NextResponse.json({ error: "Uploaded file is empty" }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large (max ${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB)` },
        { status: 413 }
      );
    }
    if (file.type && !ALLOWED_MIME.test(file.type)) {
      return NextResponse.json({ error: `Unsupported file type: ${file.type}` }, { status: 415 });
    }

    const bucketInput = String(form.get("bucket") || "cms-media");
    const bucket = ALLOWED_BUCKETS.has(bucketInput) ? bucketInput : "cms-media";
    const requestedPath = form.get("path");
    const ext = extensionFor(file);
    const generated = `uploads/${Date.now()}_${Math.random().toString(36).slice(2, 9)}.${ext}`;
    const path =
      typeof requestedPath === "string" && requestedPath.trim()
        ? sanitizePath(requestedPath)
        : generated;

    const bytes = new Uint8Array(await file.arrayBuffer());
    const supabase = createAdminClient();

    const uploadTo = () =>
      supabase.storage.from(bucket).upload(path, bytes, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type || "application/octet-stream",
      });

    let result = await uploadTo();

    // Create the public bucket on demand if it was deleted.
    if (result.error) {
      const msg = result.error.message || "";
      if (/bucket not found/i.test(msg) || (result.error as { statusCode?: string }).statusCode === "404") {
        const created = await supabase.storage.createBucket(bucket, {
          public: true,
          fileSizeLimit: MAX_FILE_SIZE,
        });
        if (created.error && !/already exists/i.test(created.error.message || "")) {
          return NextResponse.json(
            { error: `Storage bucket "${bucket}" unavailable: ${created.error.message}` },
            { status: 500 }
          );
        }
        // Ensure it is publicly readable.
        await supabase.storage.updateBucket(bucket, {
          public: true,
          fileSizeLimit: MAX_FILE_SIZE,
        });
        result = await uploadTo();
      }
    }

    if (result.error) {
      console.error("Admin upload failed:", result.error);
      return NextResponse.json({ error: result.error.message || "Upload failed" }, { status: 500 });
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl, path, bucket });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Admin upload route error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
