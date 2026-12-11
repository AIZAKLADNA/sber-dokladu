import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const dodavatel = typeof body.dodavatel === "string" ? body.dodavatel.trim() : "";

  if (!dodavatel) {
    return NextResponse.json({ error: "Chybí dodavatel." }, { status: 400 });
  }

  const update: Record<string, unknown> = { dodavatel };
  for (const key of ["stredisko", "cislo_uctu", "ulice", "mesto", "psc"] as const) {
    if (key in body) {
      const v = body[key];
      update[key] = typeof v === "string" ? v.trim() || null : null;
    }
  }

  const supabase = getSupabase();
  const { error } = await supabase.from("dodavatele_stredisko").upsert(update, { onConflict: "dodavatel" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
