/**
 * Client-side helper for admin media uploads.
 *
 * Uses a server-issued signed upload URL so the file bytes go straight from the
 * phone/browser to Supabase Storage (avoids Vercel's ~4.5 MB request body cap).
 * Small files fall back to the multipart endpoint if the signed path fails.
 */

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const EXTENSION_TYPES: Record<string, string> = {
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

function guessContentType(file: Blob, filename: string): string {
  if (file.type) return file.type;
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  return EXTENSION_TYPES[ext] || "";
}

async function readError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    if (data?.error) return data.error;
  } catch {
    // ignore non-JSON bodies
  }
  return `Upload failed (${res.status})`;
}

export async function uploadAdminFile(
  file: Blob | File,
  opts: { bucket?: string; path?: string; filename?: string } = {}
): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("File is empty");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `File too large (max ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB)`
    );
  }

  const filename =
    opts.filename ||
    (file instanceof File && file.name) ||
    `upload_${Date.now()}.jpg`;
  const contentType = guessContentType(file, filename);
  const bucket = opts.bucket || "cms-media";

  let signedError: string | null = null;

  // 1) Ask the server for a signed direct-to-storage upload URL.
  try {
    const signRes = await fetch("/api/admin/upload", {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        action: "sign",
        bucket,
        path: opts.path,
        filename,
        contentType,
        size: file.size,
      }),
    });

    if (signRes.ok) {
      const data = (await signRes.json()) as {
        url?: string;
        upload?: { signedUrl?: string; contentType?: string; bucket?: string; upsert?: boolean };
      };
      if (data.url && data.upload?.signedUrl) {
        const putRes = await fetch(data.upload.signedUrl, {
          method: "PUT",
          headers: {
            "content-type": data.upload.contentType || contentType || "application/octet-stream",
            "x-upsert": data.upload.upsert ? "true" : "false",
          },
          body: file,
        });
        if (putRes.ok) {
          return data.url;
        }
        signedError = await readError(putRes);
      } else {
        signedError = "Upload server returned an invalid signed URL";
      }
    } else {
      signedError = await readError(signRes);
      // Auth, validation and size errors won't be fixed by retrying multipart.
      if ([400, 401, 403, 413, 415].includes(signRes.status)) {
        throw new Error(signedError);
      }
    }
  } catch (err) {
    if (err instanceof Error && signedError === err.message) {
      throw err;
    }
    // Network/CORS issue — allow small-file fallback below.
    signedError = err instanceof Error ? err.message : "Upload failed";
  }

  // 2) Small-file fallback through the multipart route.
  if (file.size <= 4 * 1024 * 1024) {
    const form = new FormData();
    form.append("file", file, filename);
    if (opts.bucket) form.append("bucket", opts.bucket);
    if (opts.path) form.append("path", opts.path);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: form,
      credentials: "same-origin",
    });

    if (res.ok) {
      const data = (await res.json()) as { url?: string };
      if (data.url) return data.url;
      throw new Error("Upload server did not return a file URL");
    }
    throw new Error(await readError(res));
  }

  throw new Error(
    signedError ||
      "Upload failed: could not reach Supabase Storage. Check your internet connection and try again."
  );
}
