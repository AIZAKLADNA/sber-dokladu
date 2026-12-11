import { NextRequest, NextResponse } from "next/server";
import { parseIsdoc } from "@/lib/isdoc";
import { uploadToDrive } from "@/lib/googleDrive";
import { getSupabase } from "@/lib/supabase";
import { buildDokladFilename } from "@/lib/filename";
import { najitDuplicitu } from "@/lib/duplicity";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Chybí soubor." }, { status: 400 });
    }

    const xml = await file.text();
    const extracted = parseIsdoc(xml);

    const buffer = Buffer.from(xml, "utf-8");
    const filename = buildDokladFilename({
      cisloDokladu: extracted.cislo_dokladu,
      dodavatel: extracted.dodavatel,
      typ: "faktura",
      pripona: "isdoc",
    });
    const { fileId, webViewLink } = await uploadToDrive({
      buffer,
      filename,
      mimeType: "application/xml",
    });

    const supabase = getSupabase();

    const duplicita = await najitDuplicitu(supabase, {
      typ: "faktura",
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
        typ: "faktura",
        zdroj: "isdoc",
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

    return NextResponse.json({ doklad: data, duplicita });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Neznámá chyba při zpracování ISDOC souboru.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
