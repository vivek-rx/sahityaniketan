/**
 * Client-side helper for admin media uploads.
 *
 * Posts the file to /api/admin/upload, which authenticates the admin and
 * writes to Supabase Storage with the service-role key (working around
 * missing/RLS-locked storage buckets).
 */
export async function uploadAdminFile(
  file: Blob | File,
  opts: { bucket?: string; path?: string; filename?: string } = {}
): Promise<string> {
  const form = new FormData();
  const filename =
    opts.filename || (file instanceof File && file.name) || `upload_${Date.now()}.jpg`;
  form.append("file", file, filename);
  if (opts.bucket) form.append("bucket", opts.bucket);
  if (opts.path) form.append("path", opts.path);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: form,
    credentials: "same-origin",
  });

  let data: { url?: string; error?: string } = {};
  try {
    data = await res.json();
  } catch {
    // ignore non-JSON error bodies
  }

  if (!res.ok || !data.url) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  return data.url;
}
