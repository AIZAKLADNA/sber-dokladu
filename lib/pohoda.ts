/**
 * Generuje Pohoda XML (dataPack) pro import přijatých faktur.
 *
 * POZOR: sestaveno podle veřejně dostupné dokumentace a ukázek (ne podle
 * přímého testu v Pohodě) — je potřeba ověřit na reálném importu a podle
 * toho doladit, kdyby Pohoda některé pole odmítla nebo chtěla jinak.
 */

export type PohodaFaktura = {
  cislo_dokladu: string | null;
  dodavatel: string | null;
  ico?: string | null; // IČO dodavatele
  dic?: string | null; // DIČ dodavatele
  datum_vystaveni: string | null; // YYYY-MM-DD
  splatnost: string | null; // YYYY-MM-DD
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
  predkontace_kod?: string | null; // zkratka předkontace v Pohodě, vybraná ručně na dokladu
};

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function sazbaNazev(sazba: number | null): "high" | "low" | "none" {
  if (sazba == null) return "high";
  if (sazba >= 20) return "high";
  if (sazba > 0) return "low";
  return "none";
}

export function castka(v: number | null): string {
  return (v ?? 0).toFixed(2);
}

function oneInvoiceItem(f: PohodaFaktura, index: number, invoiceType: "receivedInvoice" | "commitment"): string {
  const symVar = xmlEscape(f.cislo_dokladu || `DOKLAD${index}`);
  const dodavatel = xmlEscape(f.dodavatel || "Neznámý dodavatel");
  const datum = f.datum_vystaveni || "";
  const splatnost = f.splatnost || f.datum_vystaveni || "";
  const sazba = sazbaNazev(f.sazba_dph);
  const zaklad = castka(f.zaklad_bez_dph);
  const dphCastka = castka(f.dph);
  const predkontace = f.predkontace_kod
    ? `\n        <inv:accounting>\n          <typ:ids>${xmlEscape(f.predkontace_kod)}</typ:ids>\n        </inv:accounting>`
    : "";
  const icoRadek = f.ico ? `\n            <typ:ico>${xmlEscape(f.ico)}</typ:ico>` : "";
  const dicRadek = f.dic ? `\n            <typ:dic>${xmlEscape(f.dic)}</typ:dic>` : "";

  return `
  <dat:dataPackItem version="2.0" id="dokl-${index}">
    <inv:invoice version="2.0">
      <inv:invoiceHeader>
        <inv:invoiceType>${invoiceType}</inv:invoiceType>
        <inv:symVar>${symVar}</inv:symVar>
        <inv:originalDocument>${symVar}</inv:originalDocument>
        <inv:date>${datum}</inv:date>
        <inv:dateTax>${datum}</inv:dateTax>
        <inv:dateDue>${splatnost}</inv:dateDue>${predkontace}
        <inv:partnerIdentity>
          <typ:address>
            <typ:company>${dodavatel}</typ:company>${icoRadek}${dicRadek}
          </typ:address>
        </inv:partnerIdentity>
        <inv:paymentType>
          <typ:paymentType>draft</typ:paymentType>
        </inv:paymentType>
      </inv:invoiceHeader>
      <inv:invoiceDetail>
        <inv:invoiceItem>
          <inv:text>${dodavatel}</inv:text>
          <inv:quantity>1</inv:quantity>
          <inv:rateVAT>${sazba}</inv:rateVAT>
          <inv:homeCurrency>
            <typ:unitPrice>${zaklad}</typ:unitPrice>
            <typ:price>${zaklad}</typ:price>
            <typ:priceVAT>${dphCastka}</typ:priceVAT>
          </inv:homeCurrency>
        </inv:invoiceItem>
      </inv:invoiceDetail>
      <inv:invoiceSummary>
        <inv:roundingDocument>math2one</inv:roundingDocument>
        <inv:homeCurrency>
          <typ:priceNone>0.00</typ:priceNone>
          <typ:priceLow>${sazba === "low" ? zaklad : "0.00"}</typ:priceLow>
          <typ:priceLowVAT>${sazba === "low" ? dphCastka : "0.00"}</typ:priceLowVAT>
          <typ:priceHigh>${sazba === "high" ? zaklad : "0.00"}</typ:priceHigh>
          <typ:priceHighVAT>${sazba === "high" ? dphCastka : "0.00"}</typ:priceHighVAT>
        </inv:homeCurrency>
      </inv:invoiceSummary>
    </inv:invoice>
  </dat:dataPackItem>`;
}

export function buildPohodaDataPack(
  faktury: PohodaFaktura[],
  invoiceType: "receivedInvoice" | "commitment" = "receivedInvoice"
): string {
  const ico = process.env.POHODA_ICO;
  const icoAttr = ico ? ` ico="${xmlEscape(ico)}"` : "";

  const items = faktury.map((f, i) => oneInvoiceItem(f, i + 1, invoiceType)).join("");
  const popis = invoiceType === "commitment" ? "účtenek (ostatní závazky)" : "přijatých faktur";

  return `<?xml version="1.0" encoding="Windows-1250"?>
<dat:dataPack version="2.0" id="sber-dokladu-${Date.now()}" application="Sběr dokladů" note="Import ${popis} ze Sběru dokladů"${icoAttr}
  xmlns:dat="http://www.stormware.cz/schema/version_2/data.xsd"
  xmlns:inv="http://www.stormware.cz/schema/version_2/invoice.xsd"
  xmlns:typ="http://www.stormware.cz/schema/version_2/type.xsd">${items}
</dat:dataPack>`;
}
