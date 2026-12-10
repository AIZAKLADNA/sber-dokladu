import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const errorParam = request.nextUrl.searchParams.get("error");

  if (errorParam) {
    return htmlResponse(`<p>Google vrátilo chybu: <code>${errorParam}</code></p>`);
  }
  if (!code) {
    return htmlResponse(`<p>Chybí parametr "code" v adrese.</p>`);
  }

  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return htmlResponse(`<p>Chybí GOOGLE_OAUTH_CLIENT_ID nebo GOOGLE_OAUTH_CLIENT_SECRET.</p>`);
  }

  const redirectUri = new URL("/api/auth/google/callback", request.url).toString();
  const client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);

  try {
    const { tokens } = await client.getToken(code);
    if (!tokens.refresh_token) {
      return htmlResponse(`
        <p><strong>Google tentokrát nevrátilo refresh token.</strong></p>
        <p>To se stává, když appka od tebe souhlas už jednou dostala dřív. Jdi na
        <a href="https://myaccount.google.com/permissions" target="_blank">myaccount.google.com/permissions</a>,
        najdi tuhle appku, zruš jí přístup, a zkus <a href="/api/auth/google/start">přihlášení znovu</a>.</p>
      `);
    }
    return htmlResponse(`
      <p><strong>Hotovo.</strong> Zkopíruj tuhle hodnotu do proměnné <code>GOOGLE_OAUTH_REFRESH_TOKEN</code> ve Vercelu
      (u všech tří prostředí – Production, Preview, Development):</p>
      <textarea readonly rows="4" style="width:100%;font-family:monospace;padding:8px;">${tokens.refresh_token}</textarea>
      <p>Tahle stránka si nic neukládá – jakmile ji zavřeš, hodnota je pryč (proto si ji hned zkopíruj).</p>
    `);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Neznámá chyba.";
    return htmlResponse(`<p>Výměna kódu za token selhala: ${message}</p>`);
  }
}

function htmlResponse(bodyHtml: string) {
  return new NextResponse(
    `<!doctype html><html lang="cs"><head><meta charset="utf-8"><title>Propojení s Google Diskem</title></head>
     <body style="font-family: ui-sans-serif, system-ui, sans-serif; max-width: 560px; margin: 60px auto; padding: 0 16px; line-height: 1.5;">
       <h1 style="font-size: 18px;">Propojení s Google Diskem</h1>
       ${bodyHtml}
     </body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}
