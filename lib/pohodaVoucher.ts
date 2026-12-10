/**
 * Generuje Pohoda XML (dataPack) pro import účtenek placených hotově přímo
 * z pokladny (agenda Pokladna, výdajový pokladní doklad) - voucher.xsd.
 *
 * POZOR: sestaveno podle veřejně dostupné dokumentace voucher.xsd a type.xsd
 * (ne podle přímého testu v Pohodě) - stejně jako u faktur/ostatních závazků
 * je potřeba ověřit na reálném importu a podle toho doladit.
 */

import { xmlEscape, sazbaNazev, castka } from "@/lib/pohoda";

export type PohodaUctenkaPokladna = {
  cislo_dokladu: string | null;
  dodavatel: string | null;
  ico?: string | null;
  dic?: string | null;
  ulice?: string | null;
  mesto?: string | null;
  psc?: string | null;
  datum_vystaveni: string | null; // YYYY-MM-DD
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
  predkontace_kod?: string | null;
  popis?: string | null;
};

function oneVoucherItem(u: PohodaUctenkaPokladna, index: number, cashAccountKod: string): string {
  const dodavatel = xmlEscape(u.dodavatel || "Neznámý dodavatel");
  const datum = u.datum_vystaveni || "";
  const sazba = sazbaNazev(u.sazba_dph);
  const zaklad = castka(u.zaklad_bez_dph);
  const dphCastka = castka(u.dph);
  const text = xmlEscape(u.popis || `Účtenka - ${u.dodavatel || "neznámý dodavatel"}`);
  const predkontace = u.predkontace_kod
    ? `\n        <vch:accounting>\n          <typ:ids>${xmlEscape(u.predkontace_kod)}</typ:ids>\n        </vch:accounting>`
    : "";
  const icoRadek = u.ico ? `\n            <typ:ico>${xmlEscape(u.ico)}</typ:ico>` : "";
  const dicRadek = u.dic ? `\n            <typ:dic>${xmlEscape(u.dic)}</typ:dic>` : "";
  const uliceRadek = u.ulice ? `\n            <typ:street>${xmlEscape(u.ulice)}</typ:street>` : "";
  const mestoRadek = u.mesto ? `\n            <typ:city>${xmlEscape(u.mesto)}</typ:city>` : "";
  const pscRadek = u.psc ? `\n            <typ:zip>${xmlEscape(u.psc)}</typ:zip>` : "";

  return `
  <dat:dataPackItem version="2.0" id="pokl-${index}">
    <vch:voucher version="2.0">
      <vch:voucherHeader>
        <vch:voucherType>expense</vch:voucherType>
        <vch:cashAccount>
          <typ:ids>${xmlEscape(cashAccountKod)}</typ:ids>
        </vch:cashAccount>
        <vch:date>${datum}</vch:date>
        <vch:text>${text}</vch:text>${predkontace}
        <vch:partnerIdentity>
          <typ:address>
            <typ:company>${dodavatel}</typ:company>${icoRadek}${dicRadek}${uliceRadek}${mestoRadek}${pscRadek}
          </typ:address>
        </vch:partnerIdentity>
      </vch:voucherHeader>
      <vch:voucherDetail>
        <vch:voucherItem>
          <vch:text>${dodavatel}</vch:text>
          <vch:quantity>1</vch:quantity>
          <vch:rateVAT>${sazba}</vch:rateVAT>
          <vch:homeCurrency>
            <typ:unitPrice>${zaklad}</typ:unitPrice>
            <typ:price>${zaklad}</typ:price>
            <typ:priceVAT>${dphCastka}</typ:priceVAT>
          </vch:homeCurrency>
        </vch:voucherItem>
      </vch:voucherDetail>
      <vch:voucherSummary>
        <vch:roundingDocument>math2one</vch:roundingDocument>
        <vch:homeCurrency>
          <typ:priceNone>0.00</typ:priceNone>
          <typ:priceLow>${sazba === "low" ? zaklad : "0.00"}</typ:priceLow>
          <typ:priceLowVAT>${sazba === "low" ? dphCastka : "0.00"}</typ:priceLowVAT>
          <typ:priceHigh>${sazba === "high" ? zaklad : "0.00"}</typ:priceHigh>
          <typ:priceHighVAT>${sazba === "high" ? dphCastka : "0.00"}</typ:priceHighVAT>
        </vch:homeCurrency>
      </vch:voucherSummary>
    </vch:voucher>
  </dat:dataPackItem>`;
}

export function buildPohodaVoucherPack(uctenky: PohodaUctenkaPokladna[]): string {
  const ico = process.env.POHODA_ICO;
  const icoAttr = ico ? ` ico="${xmlEscape(ico)}"` : "";
  const cashAccountKod = process.env.POHODA_POKLADNA_KOD;

  if (!cashAccountKod) {
    throw new Error(
      "Chybí proměnná prostředí POHODA_POKLADNA_KOD (zkratka pokladny v Pohodě) - bez ní nejde export do pokladny sestavit."
    );
  }

  const items = uctenky.map((u, i) => oneVoucherItem(u, i + 1, cashAccountKod)).join("");

  return `<?xml version="1.0" encoding="Windows-1250"?>
<dat:dataPack version="2.0" id="sber-dokladu-pokl-${Date.now()}" application="Sběr dokladů" note="Import účtenek (pokladna) ze Sběru dokladů"${icoAttr}
  xmlns:dat="http://www.stormware.cz/schema/version_2/data.xsd"
  xmlns:vch="http://www.stormware.cz/schema/version_2/voucher.xsd"
  xmlns:typ="http://www.stormware.cz/schema/version_2/type.xsd">${items}
</dat:dataPack>`;
}
