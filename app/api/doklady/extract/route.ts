import { NextRequest, NextResponse } from "next/server";
import { extractDokladFromImage } from "@/lib/gemini";
import { compressDokladImage } from "@/lib/image";
import { uploadToDrive } from "@/lib/googleDrive";
import { getSupabase } from "@/lib/supabase";
import { buildDokladFilename } from "@/lib/filename";
import { najitDuplicitu } from "@/lib/duplicity";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const typ = formData.get("typ");
    const zdroj = formData.get("zdroj");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Chybí soubor." }, { status: 400 });
    }
    if (typ !== "faktura" && typ !== "uctenka") {
      return NextResponse.json({ error: "Neplatný typ dokladu." }, { status: 400 });
    }
    if (zdroj !== "foto" && zdroj !== "soubor") {
      return NextResponse.json({ error: "Neplatný zdroj dokladu." }, { status: 400 });
    }

    const original = Buffer.from(await file.arrayBuffer());
    const { buffer, mimeType } = await compressDokladImage(original);

    const extracted = await extractDokladFromImage(buffer.toString("base64"), mimeType);

    const filename = buildDokladFilename({
      cisloDokladu: extracted.cislo_dokladu,
      dodavatel: extracted.dodavatel,
      typ,
      pripona: "jpg",
    });
    const { fileId, webViewLink, thumbnailLink } = await uploadToDrive({ buffer, filename, mimeType });

    const supabase = getSupabase();

    const duplicita = await najitDuplicitu(supabase, {
      typ,
      dodavatel: extracted.dodavatel,
      cislo_dokladu: extracted.cislo_dokladu,
    });

    let stredisko: string | null = null;
    let udaje: { cislo_uctu: string | null; ulice: string | null; mesto: string | null; psc: string | null } | null = null;
    if (extracted.dodavatel) {
      const { data: mapovani } = await supabase
        .from("dodavatele_stredisko")
        .select("stredisko, cislo_uctu, ulice, mesto, psc")
        .eq("dodavatel", extracted.dodavatel)
        .maybeSingle();
      stredisko = mapovani?.stredisko ?? null;
      udaje = mapovani ?? null;
    }

    const { data, error } = await supabase
      .from("doklady")
      .insert({
        typ,
        zdroj,
        dodavatel: extracted.dodavatel,
        ico: extracted.ico,
        dic: extracted.dic,
        cislo_uctu: udaje?.cislo_uctu ?? null,
        ulice: udaje?.ulice ?? extracted.ulice,
        mesto: udaje?.mesto ?? extracted.mesto,
        psc: udaje?.psc ?? extracted.psc,
        cislo_dokladu: extracted.cislo_dokladu,
        datum_vystaveni: extracted.datum_vystaveni,
        splatnost: extracted.splatnost,
        sazba_dph: extracted.sazba_dph,
        zaklad_bez_dph: extracted.zaklad_bez_dph,
        dph: extracted.dph,
        celkem: extracted.celkem,
        stredisko,
        drive_file_id: fileId,
        drive_file_url: webViewLink,
        stav: "ke_kontrole",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: `Uložení do databáze selhalo: ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ doklad: { ...data, thumbnail_url: thumbnailLink }, duplicita });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Neznámá chyba při zpracování dokladu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
