import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const mena = request.nextUrl.searchParams.get("mena")?.toUpperCase();
  const datum = request.nextUrl.searchParams.get("datum");

  if (!mena || !datum) {
    return NextResponse.json({ error: "Chybí měna nebo datum." }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.cnb.cz/cnbapi/exrates/daily?date=${datum}&lang=EN`);
    if (!res.ok) {
      return NextResponse.json({ error: `ČNB odpovědělo chybou (${res.status}).` }, { status: 502 });
    }

    const data = await res.json();
    const rates: Array<{ currencyCode: string; rate: number; amount: number; validFor: string }> = data.rates ?? [];
    const nalezeno = rates.find((r) => r.currencyCode === mena);

    if (!nalezeno) {
      return NextResponse.json(
        { error: `ČNB nemá pro ${mena} k ${datum} kurz (svátek/víkend?) - zkus jiné datum, nebo zadej kurz ručně.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      kurz: nalezeno.rate,
      mnozstvi: nalezeno.amount,
      platneK: nalezeno.validFor,
    });
  } catch {
    return NextResponse.json({ error: "Spojení s ČNB se nezdařilo." }, { status: 502 });
  }
}
