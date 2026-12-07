import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  getExpectedSessionToken,
  passwordMatches,
  safeFromPath,
  getRequiredDelaySeconds,
  setThrottleCookie,
  clearThrottleCookie,
} from "@/lib/auth";

const THROTTLE_COOKIE = "login_throttle";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const password = formData.get("password");
  const expectedPassword = process.env.APP_PASSWORD;
  const from = safeFromPath(request.nextUrl.searchParams.get("from"));

  const { delaySeconds, count } = await getRequiredDelaySeconds(request, THROTTLE_COOKIE);
  if (delaySeconds > 0) {
    const url = new URL("/login", request.url);
    url.searchParams.set("from", from);
    url.searchParams.set("error", "throttled");
    url.searchParams.set("wait", String(delaySeconds));
    return NextResponse.redirect(url, { status: 303 });
  }

  const ok =
    typeof password === "string" && !!expectedPassword && (await passwordMatches(password, expectedPassword));

  if (!ok) {
    const url = new URL("/login", request.url);
    url.searchParams.set("from", from);
    url.searchParams.set("error", "1");
    const response = NextResponse.redirect(url, { status: 303 });
    await setThrottleCookie(response, THROTTLE_COOKIE, count + 1);
    return response;
  }

  const token = await getExpectedSessionToken();
  const response = NextResponse.redirect(new URL(from, request.url), { status: 303 });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  clearThrottleCookie(response, THROTTLE_COOKIE);
  return response;
}
