import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = request.cookies.get("x-user-role")?.value ?? "viewer";

  // ── /studio routes require editor or publisher ──
  if (pathname.startsWith("/studio")) {
    if (role !== "editor" && role !== "publisher") {
      const url = request.nextUrl.clone();
      url.pathname = "/unauthorized";
      return NextResponse.redirect(url);
    }
  }

  // ── /api/publish requires publisher ──
  if (pathname === "/api/publish" && request.method === "POST") {
    if (role !== "publisher") {
      return NextResponse.json(
        { error: "Forbidden: publisher role required" },
        { status: 403 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/studio/:path*", "/api/publish"],
};
