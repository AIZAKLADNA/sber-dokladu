import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const dodavatel = typeof body.dodavatel === "string" ? body.dodavatel.trim() : "";
  const stredisko = typeof body.stredisko === "string" ? body.stredisko.trim() : "";

  if (!dodavatel) {
    return NextResponse.json({ error: "Chybí dodavatel." }, { status: 400 });
  }

  const supabase = getSupabase();

  if (!stredisko) {
    const { error } = await supabase.from("dodavatele_stredisko").delete().eq("dodavatel", dodavatel);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const { error } = await supabase
    .from("dodavatele_stredisko")
    .upsert({ dodavatel, stredisko }, { onConflict: "dodavatel" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
