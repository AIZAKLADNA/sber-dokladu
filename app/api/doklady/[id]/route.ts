import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { getDriveThumbnail } from "@/lib/googleDrive";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabase();
  const { data, error } = await supabase.from("doklady").select("*").eq("id", id).single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  let thumbnail_url: string | null = null;
  if (data.drive_file_id && data.zdroj !== "isdoc") {
    thumbnail_url = await getDriveThumbnail(data.drive_file_id);
  }

  return NextResponse.json({ doklad: { ...data, thumbnail_url } });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  const allowed = [
    "dodavatel",
    "cislo_dokladu",
    "datum_vystaveni",
    "splatnost",
    "sazba_dph",
    "zaklad_bez_dph",
    "dph",
    "celkem",
    "stredisko",
    "zaplaceno",
  ] as const;

  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) update[key] = body[key];
  }
  update.updated_at = new Date().toISOString();

  const supabase = getSupabase();
  const { data, error } = await supabase.from("doklady").update(update).eq("id", id).select().single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ doklad: data });
}
