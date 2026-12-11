import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const rok = Number(body.rok);
  const mesic = Number(body.mesic);

  if (!rok || !mesic) {
    return NextResponse.json({ error: "Chybí rok nebo měsíc." }, { status: 400 });
  }

  const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

  const supabase = getSupabase();
  const { error } = await supabase.from("vydane_fa_mesic").upsert(
    {
      rok,
      mesic,
      zaklad_bez_dph: num(body.zaklad_bez_dph),
      dph: num(body.dph),
      celkem: num(body.celkem),
      poznamka: typeof body.poznamka === "string" ? body.poznamka.trim() || null : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "rok,mesic" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
