import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const agendaParam = request.nextUrl.searchParams.get("agenda");
  const agenda = agendaParam === "uctenka" ? "uctenka" : "faktura";

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("predkontace")
    .select("id, zkratka, popis")
    .eq("agenda", agenda)
    .order("popis");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ predkontace: data });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const agenda = body.agenda === "uctenka" ? "uctenka" : "faktura";
  const zkratka = typeof body.zkratka === "string" ? body.zkratka.trim() : "";
  const popis = typeof body.popis === "string" ? body.popis.trim() : "";
  const md = typeof body.md === "string" ? body.md.trim() || null : null;
  const dal = typeof body.dal === "string" ? body.dal.trim() || null : null;

  if (!zkratka || !popis) {
    return NextResponse.json({ error: "Chybí zkratka nebo popis." }, { status: 400 });
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("predkontace")
    .insert({ agenda, zkratka, popis, md, dal })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ predkontace: data });
}
