import { NextResponse } from "next/server";
import { getCustomAuthorsPublic } from "@/lib/actions/authors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const authors = await getCustomAuthorsPublic();
    return NextResponse.json(
      { authors },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ authors: [] });
  }
}
