import { NextRequest, NextResponse } from "next/server";
import iconv from "iconv-lite";
import { getSupabase } from "@/lib/supabase";
import { buildPohodaDataPack, type PohodaFaktura } from "@/lib/pohoda";
import { buildPohodaVoucherPack, type PohodaUctenkaPokladna } from "@/lib/pohodaVoucher";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const rok = Number(request.nextUrl.searchParams.get("rok"));
  const mesic = Number(request.nextUrl.searchParams.get("mesic"));
  const typParam = request.nextUrl.searchParams.get("typ");
  const typ = typParam === "uctenka" ? "uctenka" : "faktura";
  const zpusobParam = request.nextUrl.searchParams.get("zpusob");
  const zpusob = zpusobParam === "pokladna" ? "pokladna" : "zavazek";

  if (!rok || !mesic) {
    return NextResponse.json({ error: "Chybí parametr rok nebo mesic." }, { status: 400 });
  }

  const from = `${rok}-${String(mesic).padStart(2, "0")}-01`;
  const toDate = new Date(rok, mesic, 1);
  const to = toDate.toISOString().slice(0, 10);

  const supabase = getSupabase();
  let query = supabase
    .from("doklady")
    .select("id, cislo_dokladu, dodavatel, ico, dic, cislo_uctu, ulice, mesto, psc, datum_vystaveni, splatnost, sazba_dph, zaklad_bez_dph, dph, celkem, predkontace_kod, forma_uhrady, popis, mena, kurz, mnozstvi_meny")
    .eq("typ", typ)
    .gte("datum_vystaveni", from)
    .lt("datum_vystaveni", to);

  if (typ === "uctenka") {
    query = zpusob === "pokladna"
      ? query.eq("uctenka_zpusob", "pokladna")
      : query.or("uctenka_zpusob.is.null,uctenka_zpusob.eq.zavazek");
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data || data.length === 0) {
    const nazev = typ === "uctenka" ? (zpusob === "pokladna" ? "pokladní účtenky" : "účtenky (ostatní závazky)") : "faktury";
    return NextResponse.json({ error: `Za tenhle měsíc nejsou žádné ${nazev} k exportu.` }, { status: 404 });
  }

  let xml: string;
  try {
    xml =
      typ === "uctenka" && zpusob === "pokladna"
        ? buildPohodaVoucherPack(data as PohodaUctenkaPokladna[])
        : buildPohodaDataPack(data as PohodaFaktura[], typ === "uctenka" ? "commitment" : "receivedInvoice");
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sestavení XML selhalo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
  const encoded = iconv.encode(xml, "win1250");

  const { error: stavError } = await supabase
    .from("doklady")
    .update({ stav: "vyexportovano", updated_at: new Date().toISOString() })
    .in("id", data.map((d) => d.id));

  if (stavError) {
    // Soubor je už správně sestavený a stahuje se dál - jen se nepovedlo
    // označit doklady jako vyexportované, což by hrozilo duplicitním
    // exportem příště. Zalogováno ať se to dá dohledat, kdyby nastalo.
    console.error("Export do Pohody: označení dokladů jako vyexportováno selhalo:", stavError.message);
  }

  const nazevSouboru = typ === "uctenka" ? `uctenka-${zpusob}` : typ;

  return new NextResponse(encoded, {
    headers: {
      "Content-Type": "application/xml; charset=windows-1250",
      "Content-Disposition": `attachment; filename="${nazevSouboru}-${rok}-${String(mesic).padStart(2, "0")}.xml"`,
    },
  });
}
