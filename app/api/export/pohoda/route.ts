import { NextRequest, NextResponse } from "next/server";
import iconv from "iconv-lite";
import { getSupabase } from "@/lib/supabase";
import { buildPohodaDataPack, type PohodaFaktura } from "@/lib/pohoda";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const rok = Number(request.nextUrl.searchParams.get("rok"));
  const mesic = Number(request.nextUrl.searchParams.get("mesic"));
  const typParam = request.nextUrl.searchParams.get("typ");
  const typ = typParam === "uctenka" ? "uctenka" : "faktura";

  if (!rok || !mesic) {
    return NextResponse.json({ error: "Chybí parametr rok nebo mesic." }, { status: 400 });
  }

  const from = `${rok}-${String(mesic).padStart(2, "0")}-01`;
  const toDate = new Date(rok, mesic, 1);
  const to = toDate.toISOString().slice(0, 10);

  const supabase = getSupabase();
  const [{ data, error }, { data: strediskaData }] = await Promise.all([
    supabase
      .from("doklady")
      .select("id, cislo_dokladu, dodavatel, datum_vystaveni, splatnost, sazba_dph, zaklad_bez_dph, dph, celkem, stredisko")
      .eq("typ", typ)
      .gte("datum_vystaveni", from)
      .lt("datum_vystaveni", to),
    supabase.from("strediska").select("nazev, pohoda_kod"),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data || data.length === 0) {
    const nazev = typ === "uctenka" ? "účtenky" : "faktury";
    return NextResponse.json({ error: `Za tenhle měsíc nejsou žádné ${nazev} k exportu.` }, { status: 404 });
  }

  const kodPodleStrediska = new Map((strediskaData ?? []).map((s) => [s.nazev, s.pohoda_kod]));
  const faktury: PohodaFaktura[] = data.map((d) => ({
    ...d,
    predkontace_kod: d.stredisko ? kodPodleStrediska.get(d.stredisko) ?? null : null,
  }));

  const xml = buildPohodaDataPack(faktury);
  const encoded = iconv.encode(xml, "win1250");

  await supabase
    .from("doklady")
    .update({ stav: "vyexportovano", updated_at: new Date().toISOString() })
    .in("id", data.map((d) => d.id));

  return new NextResponse(encoded, {
    headers: {
      "Content-Type": "application/xml; charset=windows-1250",
      "Content-Disposition": `attachment; filename="${typ}-${rok}-${String(mesic).padStart(2, "0")}.xml"`,
    },
  });
}
