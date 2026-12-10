import { NextRequest, NextResponse } from "next/server";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ ico: string }> }) {
  const { ico } = await params;
  const cisteIco = ico.replace(/\s/g, "");

  if (!/^\d{8}$/.test(cisteIco)) {
    return NextResponse.json({ error: "IČO musí mít 8 číslic." }, { status: 400 });
  }

  try {
    const res = await fetch(`https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/${cisteIco}`);

    if (res.status === 404) {
      return NextResponse.json({ error: "V ARESu se nenašel žádný subjekt s tímhle IČO." }, { status: 404 });
    }
    if (!res.ok) {
      return NextResponse.json({ error: `ARES odpovědělo chybou (${res.status}).` }, { status: 502 });
    }

    const data = await res.json();

    return NextResponse.json({
      obchodniJmeno: data.obchodniJmeno ?? null,
      ico: data.ico ?? cisteIco,
      dic: data.dic ?? null,
      sidlo: data.sidlo?.textovaAdresa ?? null,
    });
  } catch {
    return NextResponse.json({ error: "Spojení s ARESem se nezdařilo." }, { status: 502 });
  }
}
