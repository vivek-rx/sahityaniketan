import { NextRequest, NextResponse } from "next/server";
import { searchBooksOnline } from "@/lib/book-api";
import { mapDbBookToVolume } from "@/lib/book-mapper";
import { getBooks } from "@/lib/actions/books";
import type { Book } from "@/types/database";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q") || "";
  const parsedLimit = parseInt(searchParams.get("limit") || "15", 10);
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 50)
    : 15;

  try {
    const { books: dbBooks, total } = await getBooks({ search: query, pageSize: limit });
    const mappedDbBooks = (dbBooks || []).map((b: Book, idx: number) =>
      mapDbBookToVolume(b, idx)
    );

    if (mappedDbBooks.length > 0) {
      return NextResponse.json({
        success: true,
        count: mappedDbBooks.length,
        total,
        query,
        books: mappedDbBooks,
      });
    }

    const books = await searchBooksOnline(query || "मराठी", limit);
    return NextResponse.json({
      success: true,
      count: books.length,
      total: books.length,
      query,
      books,
    });
  } catch (error) {
    console.error("API error fetching books:", error);
    return NextResponse.json({
      success: true,
      count: 0,
      query,
      books: [],
    });
  }
}
