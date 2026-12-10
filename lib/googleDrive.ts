import { google } from "googleapis";
import { Readable } from "stream";

function getOAuthClient() {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Chybí proměnná prostředí GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET nebo GOOGLE_OAUTH_REFRESH_TOKEN."
    );
  }
  const client = new google.auth.OAuth2(clientId, clientSecret);
  client.setCredentials({ refresh_token: refreshToken });
  return client;
}

export async function uploadToDrive(params: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
}): Promise<{ fileId: string; webViewLink: string }> {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!folderId) {
    throw new Error("Chybí proměnná prostředí GOOGLE_DRIVE_FOLDER_ID.");
  }

  const drive = google.drive({ version: "v3", auth: getOAuthClient() });

  const res = await drive.files.create({
    requestBody: {
      name: params.filename,
      parents: [folderId],
    },
    media: {
      mimeType: params.mimeType,
      body: Readable.from(params.buffer),
    },
    fields: "id, webViewLink",
  });

  if (!res.data.id || !res.data.webViewLink) {
    throw new Error("Nahrání na Disk se nezdařilo — chybí id nebo odkaz v odpovědi.");
  }

  return { fileId: res.data.id, webViewLink: res.data.webViewLink };
}
