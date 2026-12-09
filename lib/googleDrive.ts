import { google } from "googleapis";
import { Readable } from "stream";

function getAuth() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (!email || !key) {
    throw new Error(
      "Chybí proměnná prostředí GOOGLE_SERVICE_ACCOUNT_EMAIL nebo GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY."
    );
  }
  return new google.auth.JWT({
    email,
    // Ve Vercelu se znaky \n v proměnné prostředí ukládají jako doslovné
    // dva znaky "\" a "n" – je potřeba je převést zpět na skutečný nový řádek.
    key: key.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/drive.file"],
  });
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

  const drive = google.drive({ version: "v3", auth: getAuth() });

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
