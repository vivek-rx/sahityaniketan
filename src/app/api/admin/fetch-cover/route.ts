import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/require-admin";
import { resolveFreeApiCoverUrl } from "@/lib/open-library-cover";

export const dynamic = "force-dynamic";

/**
 * Authenticated admin endpoint to fetch a real book cover URL directly from
 * Open Library (by ISBN first, then author-verified title search).
 * Zero image bytes are downloaded or stored in Supabase Storage.
 */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: "Auth check failed" }, { status: 500 });
  }

  try {
    const body = (await request.json()) as {
      isbn?: string;
      title?: string;
      titleMarathi?: string;
      author?: string;
    };

    const url = await resolveFreeApiCoverUrl({
      isbn: body.isbn?.trim() || null,
      title: body.title?.trim() || null,
      titleMarathi: body.titleMarathi?.trim() || null,
      author: body.author?.trim() || null,
    });

    if (!url) {
      return NextResponse.json(
        { ok: false, error: "No matching cover found on Open Library." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, url });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to search Open Library." },
      { status: 500 }
    );
  }
}
