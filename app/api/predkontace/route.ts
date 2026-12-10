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
