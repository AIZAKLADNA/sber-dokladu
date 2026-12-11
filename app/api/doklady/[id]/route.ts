import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabase();
  const [{ data, error }, { data: prilohy }] = await Promise.all([
    supabase.from("doklady").select("*").eq("id", id).single(),
    supabase.from("doklad_prilohy").select("id, drive_file_url, poradi").eq("doklad_id", id).order("poradi"),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({ doklad: data, prilohy: prilohy ?? [] });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  const allowed = [
    "dodavatel",
    "ico",
    "dic",
    "cislo_uctu",
    "ulice",
    "mesto",
    "psc",
    "cislo_dokladu",
    "datum_vystaveni",
    "splatnost",
    "sazba_dph",
    "zaklad_bez_dph",
    "dph",
    "celkem",
    "stredisko",
    "predkontace_kod",
    "uctenka_zpusob",
    "forma_uhrady",
    "popis",
    "mena",
    "kurz",
    "mnozstvi_meny",
    "zaplaceno",
  ] as const;

  const numericFields = ["sazba_dph", "zaklad_bez_dph", "dph", "celkem", "kurz", "mnozstvi_meny"] as const;
  const formaUhradyPovolene = ["draft", "cash", "creditcard", "postal", "cheque", "encashment", "compensation"];
  const uctenkaZpusobPovolene = ["zavazek", "pokladna"];

  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (!(key in body)) continue;
    const value = body[key];

    if ((numericFields as readonly string[]).includes(key)) {
      if (value !== null && typeof value !== "number") continue;
      update[key] = value;
      continue;
    }
    if (key === "forma_uhrady" && value !== null && !formaUhradyPovolene.includes(value)) continue;
    if (key === "uctenka_zpusob" && value !== null && !uctenkaZpusobPovolene.includes(value)) continue;
    if (key === "zaplaceno" && typeof value !== "boolean") continue;

    update[key] = value;
  }
  update.updated_at = new Date().toISOString();

  const supabase = getSupabase();
  const { data, error } = await supabase.from("doklady").update(update).eq("id", id).select().single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ doklad: data });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabase();
  const { error } = await supabase.from("doklady").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
