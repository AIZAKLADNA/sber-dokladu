import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, getExpectedSessionToken, safeFromPath } from "@/lib/auth";

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|login|api/login|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)$).*)",
  ],
};

export async function middleware(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const expected = await getExpectedSessionToken();

  if (cookie !== expected) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", safeFromPath(request.nextUrl.pathname));
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
