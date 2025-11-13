import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/jwt";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Allow public API routes
  if (
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/logout" ||
    pathname === "/api/admin/verify"
  ) {
    return NextResponse.next();
  }

  // Check if the route is an admin route (pages or protected API routes)
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    // Allow access to login page
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }

    // For API routes, check Authorization header
    if (pathname.startsWith("/api/admin")) {
      const authHeader = request.headers.get("authorization");
      const token = authHeader?.replace("Bearer ", "");

      if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const decoded = await verifyToken(token);

      if (!decoded) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

    }

    // For page routes, we'll check auth client-side
    // Middleware can't access localStorage, so we let the page handle it
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
