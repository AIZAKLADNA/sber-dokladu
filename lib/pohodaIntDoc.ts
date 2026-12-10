/**
 * Generuje Pohoda XML (dataPack) pro import účtenek jako Interní doklady
 * (agenda "Ostatní závazky" podle zadání uživatelky).
 *
 * POZOR: sestaveno podle veřejně dostupné dokumentace intDoc.xsd a type.xsd
 * (ne podle přímého testu v Pohodě) — stejně jako u faktur je potřeba
 * ověřit na reálném importu a podle toho doladit.
 */

import { xmlEscape, sazbaNazev, castka } from "@/lib/pohoda";

export type PohodaUctenka = {
  cislo_dokladu: string | null;
  dodavatel: string | null;
  datum_vystaveni: string | null; // YYYY-MM-DD
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
  predkontace_kod?: string | null;
};

function oneIntDocItem(u: PohodaUctenka, index: number): string {
  const dodavatel = xmlEscape(u.dodavatel || "Neznámý dodavatel");
  const datum = u.datum_vystaveni || "";
  const sazba = sazbaNazev(u.sazba_dph);
  const zaklad = castka(u.zaklad_bez_dph);
  const dphCastka = castka(u.dph);
  const text = xmlEscape(`Účtenka - ${u.dodavatel || "neznámý dodavatel"}`);
  const predkontace = u.predkontace_kod
    ? `\n        <int:accounting>\n          <typ:ids>${xmlEscape(u.predkontace_kod)}</typ:ids>\n        </int:accounting>`
    : "";

  return `
  <dat:dataPackItem version="2.0" id="uct-${index}">
    <int:intDoc version="2.0">
      <int:intDocHeader>
        <int:date>${datum}</int:date>
        <int:text>${text}</int:text>${predkontace}
        <int:partnerIdentity>
          <typ:address>
            <typ:company>${dodavatel}</typ:company>
          </typ:address>
        </int:partnerIdentity>
      </int:intDocHeader>
      <int:intDocDetail>
        <int:intDocItem>
          <int:text>${dodavatel}</int:text>
          <int:quantity>1</int:quantity>
          <int:rateVAT>${sazba}</int:rateVAT>
          <int:homeCurrency>
            <typ:unitPrice>${zaklad}</typ:unitPrice>
            <typ:price>${zaklad}</typ:price>
            <typ:priceVAT>${dphCastka}</typ:priceVAT>
          </int:homeCurrency>
        </int:intDocItem>
      </int:intDocDetail>
      <int:intDocSummary>
        <int:roundingDocument>math2one</int:roundingDocument>
        <int:homeCurrency>
          <typ:priceNone>0.00</typ:priceNone>
          <typ:priceLow>${sazba === "low" ? zaklad : "0.00"}</typ:priceLow>
          <typ:priceLowVAT>${sazba === "low" ? dphCastka : "0.00"}</typ:priceLowVAT>
          <typ:priceHigh>${sazba === "high" ? zaklad : "0.00"}</typ:priceHigh>
          <typ:priceHighVAT>${sazba === "high" ? dphCastka : "0.00"}</typ:priceHighVAT>
        </int:homeCurrency>
      </int:intDocSummary>
    </int:intDoc>
  </dat:dataPackItem>`;
}

export function buildPohodaIntDocPack(uctenky: PohodaUctenka[]): string {
  const ico = process.env.POHODA_ICO;
  const icoAttr = ico ? ` ico="${xmlEscape(ico)}"` : "";

  const items = uctenky.map((u, i) => oneIntDocItem(u, i + 1)).join("");

  return `<?xml version="1.0" encoding="Windows-1250"?>
<dat:dataPack version="2.0" id="sber-dokladu-uct-${Date.now()}" application="Sběr dokladů" note="Import účtenek (ostatní závazky) ze Sběru dokladů"${icoAttr}
  xmlns:dat="http://www.stormware.cz/schema/version_2/data.xsd"
  xmlns:int="http://www.stormware.cz/schema/version_2/intDoc.xsd"
  xmlns:typ="http://www.stormware.cz/schema/version_2/type.xsd">${items}
</dat:dataPack>`;
}
