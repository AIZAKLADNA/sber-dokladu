import { NextRequest, NextResponse } from "next/server";
import { compressDokladImage } from "@/lib/image";
import { uploadToDrive } from "@/lib/googleDrive";
import { getSupabase } from "@/lib/supabase";
import { extractDokladFromImage } from "@/lib/gemini";
import { buildDokladZaklad } from "@/lib/filename";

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
    const [{ count }, { data: doklad }] = await Promise.all([
      supabase.from("doklad_prilohy").select("id", { count: "exact", head: true }).eq("doklad_id", id),
      supabase.from("doklady").select("cislo_dokladu, dodavatel, typ").eq("id", id).single(),
    ]);
    const poradi = (count ?? 0) + 2; // stránka 1 je hlavní soubor dokladu

    const zaklad = buildDokladZaklad({
      cisloDokladu: doklad?.cislo_dokladu ?? null,
      dodavatel: doklad?.dodavatel ?? null,
      typ: doklad?.typ ?? "doklad",
    });
    const filename = `${zaklad}_s${poradi}.jpg`;
    const { webViewLink } = await uploadToDrive({ buffer, filename, mimeType });

    const { data, error } = await supabase
      .from("doklad_prilohy")
      .insert({ doklad_id: id, drive_file_url: webViewLink, poradi })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: `Uložení přílohy selhalo: ${error.message}` }, { status: 500 });
    }

    // Zkusit z nově přidané strany přečíst i částky (bývají na poslední straně
    // víceslistových dokladů) - když se to nepovede, příloha se stejně uloží.
    let extracted = null;
    try {
      extracted = await extractDokladFromImage(buffer.toString("base64"), mimeType);
    } catch {
      extracted = null;
    }

    return NextResponse.json({ priloha: data, extracted });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Neznámá chyba při nahrávání další strany.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
