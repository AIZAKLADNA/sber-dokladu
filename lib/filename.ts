function sanitizovat(s: string): string {
  return s
    .replace(/[\\/:*?"<>|]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 60);
}

/** Základ názvu souboru (bez přípony) ve tvaru "cislo-dokladu_dodavatel", ať
 * jsou doklady na Disku seřazené podle čísla a dají se podle něj i dohledat.
 * Když číslo ani dodavatel chybí, spadne zpátky na typ dokladu + časové razítko. */
export function buildDokladZaklad(params: {
  cisloDokladu: string | null;
  dodavatel: string | null;
  typ: string;
}): string {
  const { cisloDokladu, dodavatel, typ } = params;
  const cislo = cisloDokladu ? sanitizovat(cisloDokladu) : "";
  const jmeno = dodavatel ? sanitizovat(dodavatel) : "";

  const zaklad = [cislo, jmeno].filter(Boolean).join("_");
  return zaklad || `${typ}-${Date.now()}`;
}

export function buildDokladFilename(params: {
  cisloDokladu: string | null;
  dodavatel: string | null;
  typ: string;
  pripona: string;
}): string {
  return `${buildDokladZaklad(params)}.${params.pripona}`;
}
