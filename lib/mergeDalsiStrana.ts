import type { ExtractedDoklad } from "@/lib/gemini";

type DokladZaklad = {
  dodavatel: string | null;
  ico: string | null;
  dic: string | null;
  cislo_dokladu: string | null;
  datum_vystaveni: string | null;
  splatnost: string | null;
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
};

/**
 * Když se k dokladu přidá další strana (u víceslistových faktur bývají
 * částky až na poslední straně), sloučí z ní přečtené údaje do dokladu:
 * částky se přepíšou novými (poslední strana vítězí), hlavičkové údaje
 * (dodavatel, číslo, data) se jen doplní, pokud na první straně chyběly.
 */
export function mergeDalsiStrana<T extends DokladZaklad>(doklad: T, extracted: ExtractedDoklad): Partial<T> {
  const patch: Partial<DokladZaklad> = {};

  if (extracted.celkem != null) patch.celkem = extracted.celkem;
  if (extracted.dph != null) patch.dph = extracted.dph;
  if (extracted.zaklad_bez_dph != null) patch.zaklad_bez_dph = extracted.zaklad_bez_dph;
  if (extracted.sazba_dph != null) patch.sazba_dph = extracted.sazba_dph;

  if (!doklad.dodavatel && extracted.dodavatel) patch.dodavatel = extracted.dodavatel;
  if (!doklad.ico && extracted.ico) patch.ico = extracted.ico;
  if (!doklad.dic && extracted.dic) patch.dic = extracted.dic;
  if (!doklad.cislo_dokladu && extracted.cislo_dokladu) patch.cislo_dokladu = extracted.cislo_dokladu;
  if (!doklad.datum_vystaveni && extracted.datum_vystaveni) patch.datum_vystaveni = extracted.datum_vystaveni;
  if (!doklad.splatnost && extracted.splatnost) patch.splatnost = extracted.splatnost;

  return patch as Partial<T>;
}
