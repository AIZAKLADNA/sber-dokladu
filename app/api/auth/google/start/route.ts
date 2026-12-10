import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: "Chybí GOOGLE_OAUTH_CLIENT_ID nebo GOOGLE_OAUTH_CLIENT_SECRET." },
      { status: 500 }
    );
  }

  const redirectUri = new URL("/api/auth/google/callback", request.url).toString();
  const client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/drive.file"],
  });

  return NextResponse.redirect(url);
}
