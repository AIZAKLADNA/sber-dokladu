import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("strediska").select("id, nazev, pohoda_kod").order("nazev");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ strediska: data });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const nazev = typeof body.nazev === "string" ? body.nazev.trim() : "";
  const pohodaKod = typeof body.pohoda_kod === "string" ? body.pohoda_kod.trim() || null : null;

  if (!nazev) {
    return NextResponse.json({ error: "Chybí název střediska." }, { status: 400 });
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("strediska")
    .insert({ nazev, pohoda_kod: pohodaKod })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ stredisko: data });
}
