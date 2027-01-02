import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { verifyCloudflareAccessToken } from "@/lib/auth/cloudflare-access";

const NOINDEX_HEADER = "noindex, nofollow, noarchive, nosnippet";

function normalizeHost(raw: string | null): string {
  if (!raw) return "";
  const first = raw.split(",")[0].trim().toLowerCase();
  // Strip port (handles IPv4/domain:port and leaves IPv6 brackets cleanly)
  if (first.startsWith("[")) {
    const end = first.indexOf("]");
    return end !== -1 ? first.slice(0, end + 1) : first;
  }
  return first.replace(/:\d+$/, "");
}

function getAdminHosts(): string[] {
  return (process.env.ADMIN_HOST || "")
    .split(",")
    .map((h) => normalizeHost(h))
    .filter(Boolean);
}

function isLocalHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

function withPrivateHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Robots-Tag", NOINDEX_HEADER);
  res.headers.set("Cache-Control", "no-store, max-age=0");
  return res;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const host = normalizeHost(
    request.headers.get("x-forwarded-host") || request.headers.get("host")
  );
  const adminHosts = getAdminHosts();
  const hostIsolationEnabled = adminHosts.length > 0 && !isLocalHost(host);
  const onAdminHost = adminHosts.includes(host);
  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");

  // 1) Public domain isolation: hide /admin and /api/admin/* completely (404)
  //    when ADMIN_HOST is configured and the request isn't on the admin host.
  if (hostIsolationEnabled && !onAdminHost) {
    if (isAdminRoute) {
      return withPrivateHeaders(new NextResponse("Not Found", { status: 404 }));
    }
    return NextResponse.next({ request });
  }

  // 2) On the dedicated admin subdomain, send `/` straight into `/admin`.
  if (hostIsolationEnabled && onAdminHost && pathname === "/") {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin";
    adminUrl.search = "";
    return withPrivateHeaders(NextResponse.redirect(adminUrl));
  }

  // Don't touch public `/` when ADMIN_HOST isn't configured yet.
  if (!isAdminRoute) {
    return NextResponse.next({ request });
  }

  // 3) Cloudflare Zero Trust Access edge verification (fails closed once
  //    CF_ACCESS_TEAM_DOMAIN + CF_ACCESS_AUD are set).
  const cfResult = await verifyCloudflareAccessToken(
    request.headers.get("cf-access-jwt-assertion")
  );
  if (cfResult.enabled && !cfResult.ok) {
    return withPrivateHeaders(
      new NextResponse("Forbidden: Cloudflare Access verification required.", {
        status: 403,
      })
    );
  }

  // API admin routes perform their own JSON 401/403 check via requireAdmin().
  if (pathname.startsWith("/api/admin")) {
    return withPrivateHeaders(NextResponse.next({ request }));
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return withPrivateHeaders(supabaseResponse);
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // 4) Protect all /admin/* routes (except /admin/login) with Supabase auth.
  if (!pathname.startsWith("/admin/login")) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.search = "";
      return withPrivateHeaders(NextResponse.redirect(loginUrl));
    }
  }

  return withPrivateHeaders(supabaseResponse);
}

export const config = {
  matcher: ["/", "/admin/:path*", "/api/admin/:path*"],
};
