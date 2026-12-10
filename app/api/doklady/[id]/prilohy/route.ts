import { NextRequest, NextResponse } from "next/server";
import { compressDokladImage } from "@/lib/image";
import { uploadToDrive } from "@/lib/googleDrive";
import { getSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Chybí soubor." }, { status: 400 });
    }

    const original = Buffer.from(await file.arrayBuffer());
    const { buffer, mimeType } = await compressDokladImage(original);

    const supabase = getSupabase();
    const { count } = await supabase
      .from("doklad_prilohy")
      .select("id", { count: "exact", head: true })
      .eq("doklad_id", id);
    const poradi = (count ?? 0) + 2; // stránka 1 je hlavní soubor dokladu

    const filename = `priloha-${id}-${poradi}.jpg`;
    const { webViewLink } = await uploadToDrive({ buffer, filename, mimeType });

    const { data, error } = await supabase
      .from("doklad_prilohy")
      .insert({ doklad_id: id, drive_file_url: webViewLink, poradi })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: `Uložení přílohy selhalo: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ priloha: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Neznámá chyba při nahrávání další strany.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
