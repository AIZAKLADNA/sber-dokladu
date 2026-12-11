import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const rok = Number(request.nextUrl.searchParams.get("rok"));
  const mesic = Number(request.nextUrl.searchParams.get("mesic"));

  if (!rok || !mesic) {
    return NextResponse.json({ error: "Chybí rok nebo měsíc." }, { status: 400 });
  }

  const from = `${rok}-${String(mesic).padStart(2, "0")}-01`;
  const toDate = new Date(rok, mesic, 1);
  const to = toDate.toISOString().slice(0, 10);

  const supabase = getSupabase();
  const [{ data: doklady, error: e1 }, { data: vydane, error: e2 }] = await Promise.all([
    supabase.from("doklady").select("dph, celkem").gte("datum_vystaveni", from).lt("datum_vystaveni", to),
    supabase.from("vydane_fa_mesic").select("*").eq("rok", rok).eq("mesic", mesic).maybeSingle(),
  ]);

  if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
  if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });

  const prijateDph = (doklady ?? []).reduce((acc, d) => acc + (d.dph ?? 0), 0);
  const prijateCelkem = (doklady ?? []).reduce((acc, d) => acc + (d.celkem ?? 0), 0);

  return NextResponse.json({
    prijateDph,
    prijateCelkem,
    vydane: vydane ?? { zaklad_bez_dph: null, dph: null, celkem: null, poznamka: null },
  });
}
