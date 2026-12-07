import { NextRequest, NextResponse } from "next/server";

export const SESSION_COOKIE = "app_session";

export async function hmac(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("Chybí proměnná prostředí AUTH_SECRET.");
  }
  return secret;
}

export async function getExpectedSessionToken(): Promise<string> {
  return hmac(getAuthSecret(), "authenticated");
}

async function sha256Hex(value: string): Promise<string> {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Porovná dvě heslové hodnoty bez prozrazení jejich délky/obsahu přes dobu
 * porovnávání – obě strany se nejdřív zahashují na stejně dlouhý otisk.
 */
export async function passwordMatches(input: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256Hex(input), sha256Hex(expected)]);
  return a === b;
}

/**
 * Pojistka proti open redirectu: "from" parametr může ukazovat jen na
 * relativní cestu uvnitř appky, nikdy na cizí doménu.
 */
export function safeFromPath(value: string | null | undefined): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

async function signThrottle(secret: string, count: number, lastAttempt: number): Promise<string> {
  return hmac(secret, `throttle:${count}:${lastAttempt}`);
}

function parseThrottleCookie(value: string | undefined): { count: number; lastAttempt: number; sig: string } | null {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const count = Number(parts[0]);
  const lastAttempt = Number(parts[1]);
  if (!Number.isFinite(count) || !Number.isFinite(lastAttempt)) return null;
  return { count, lastAttempt, sig: parts[2] };
}

function requiredDelayForCount(count: number): number {
  if (count <= 2) return 0;
  return Math.min(2 ** (count - 2), 300);
}

/**
 * Bezstavové omezení počtu pokusů o přihlášení – počet a čas posledního
 * pokusu se nese v podepsané cookie, takže appka nepotřebuje žádnou DB
 * tabulku navíc. Vrací, kolik vteřin ještě musí žadatel počkat.
 */
export async function getRequiredDelaySeconds(
  request: NextRequest,
  cookieName: string
): Promise<{ delaySeconds: number; count: number }> {
  const parsed = parseThrottleCookie(request.cookies.get(cookieName)?.value);
  if (!parsed) return { delaySeconds: 0, count: 0 };

  const expectedSig = await signThrottle(getAuthSecret(), parsed.count, parsed.lastAttempt);
  if (expectedSig !== parsed.sig) return { delaySeconds: 0, count: 0 };

  const required = requiredDelayForCount(parsed.count);
  const elapsed = Date.now() / 1000 - parsed.lastAttempt;
  return { delaySeconds: Math.max(0, Math.ceil(required - elapsed)), count: parsed.count };
}

export async function setThrottleCookie(response: NextResponse, cookieName: string, count: number): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const sig = await signThrottle(getAuthSecret(), count, now);
  response.cookies.set(cookieName, `${count}.${now}.${sig}`, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
  });
}

export function clearThrottleCookie(response: NextResponse, cookieName: string): void {
  response.cookies.delete(cookieName);
}
