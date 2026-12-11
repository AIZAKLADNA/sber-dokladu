const MODEL = "gemini-3.5-flash-lite";

export type ExtractedDoklad = {
  dodavatel: string | null;
  ico: string | null;
  dic: string | null;
  ulice: string | null;
  mesto: string | null;
  psc: string | null;
  cislo_dokladu: string | null;
  datum_vystaveni: string | null; // YYYY-MM-DD
  splatnost: string | null; // YYYY-MM-DD
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
};

const PROMPT = `Jsi účetní asistent. Z přiložené fotky/skenu faktury nebo účtenky
vytáhni tato pole a vrať je JAKO JEDINÝ JSON OBJEKT bez dalšího textu kolem:

{
  "dodavatel": string nebo null (název firmy/dodavatele),
  "ico": string nebo null (IČO dodavatele - jen číslice, bez mezer),
  "dic": string nebo null (DIČ dodavatele, obvykle ve formátu CZ12345678),
  "ulice": string nebo null (ulice a číslo popisné ze sídla dodavatele),
  "mesto": string nebo null (obec/město ze sídla dodavatele),
  "psc": string nebo null (PSČ ze sídla dodavatele, jen číslice),
  "cislo_dokladu": string nebo null (číslo faktury/dokladu),
  "datum_vystaveni": string ve formátu YYYY-MM-DD nebo null,
  "splatnost": string ve formátu YYYY-MM-DD nebo null (pokud na dokladu není, nech null),
  "sazba_dph": číslo (procento, např. 21, 12, 0) nebo null (hlavní/převažující sazba na dokladu),
  "zaklad_bez_dph": číslo (základ bez DPH) nebo null,
  "dph": číslo (výše DPH) nebo null,
  "celkem": číslo (celková částka s DPH) nebo null
}

IČO a DIČ patří dodavateli (vystaviteli dokladu), ne odběrateli/firmě Jana Palle s.r.o.
Čísla vždy jako obyčejná čísla (tečka jako desetinný oddělovač, bez "Kč", bez mezer).
Pokud si nejsi jistý/á hodnotou, dej radši null než hádej.`;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function volatGemini(apiKey: string, imageBase64: string, mimeType: string) {
  const pokusyProdlevy = [0, 1200, 2500]; // ms před pokusem - první hned, pak 2x opakování

  let posledniChyba: Error = new Error("Neznámá chyba při volání Gemini.");

  for (const prodleva of pokusyProdlevy) {
    if (prodleva > 0) await sleep(prodleva);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: PROMPT },
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0,
          },
        }),
      }
    );

    if (res.ok) return res;

    // 503 (přetížený model) a 429 (rate limit) - stojí za to zkusit znovu, jiné chyby ne
    if (res.status !== 503 && res.status !== 429) {
      const detail = await res.text();
      throw new Error(`Gemini API selhalo (${res.status}): ${detail.slice(0, 500)}`);
    }

    const detail = await res.text();
    posledniChyba = new Error(`Gemini API selhalo (${res.status}): ${detail.slice(0, 500)}`);
  }

  throw new Error(
    "Gemini je teď dočasně přetížené (zkoušeno 3x). Zkus to prosím za chvíli znovu — " + posledniChyba.message
  );
}

export async function extractDokladFromImage(
  imageBase64: string,
  mimeType: string
): Promise<ExtractedDoklad> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Chybí proměnná prostředí GEMINI_API_KEY.");
  }

  const res = await volatGemini(apiKey, imageBase64, mimeType);
  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini nevrátilo žádný text k rozpoznání.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Odpověď z Gemini nešla přečíst jako JSON.");
  }

  const p = parsed as Record<string, unknown>;
  const num = (v: unknown): number | null => {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : null;
    return n != null && Number.isFinite(n) ? n : null;
  };
  const str = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v : null);

  return {
    dodavatel: str(p.dodavatel),
    ico: str(p.ico),
    dic: str(p.dic),
    ulice: str(p.ulice),
    mesto: str(p.mesto),
    psc: str(p.psc),
    cislo_dokladu: str(p.cislo_dokladu),
    datum_vystaveni: str(p.datum_vystaveni),
    splatnost: str(p.splatnost),
    sazba_dph: num(p.sazba_dph),
    zaklad_bez_dph: num(p.zaklad_bez_dph),
    dph: num(p.dph),
    celkem: num(p.celkem),
  };
}
