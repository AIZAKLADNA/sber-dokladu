/**
 * Generuje Pohoda XML (dataPack) pro import přijatých faktur.
 *
 * POZOR: sestaveno podle veřejně dostupné dokumentace a ukázek (ne podle
 * přímého testu v Pohodě) — je potřeba ověřit na reálném importu a podle
 * toho doladit, kdyby Pohoda některé pole odmítla nebo chtěla jinak.
 */

export type PohodaFormaUhrady =
  | "draft"
  | "cash"
  | "creditcard"
  | "postal"
  | "cheque"
  | "encashment"
  | "compensation";

export type PohodaFaktura = {
  cislo_dokladu: string | null;
  dodavatel: string | null;
  ico?: string | null; // IČO dodavatele
  dic?: string | null; // DIČ dodavatele
  cislo_uctu?: string | null; // formát "123456789/0100"
  ulice?: string | null;
  mesto?: string | null;
  psc?: string | null;
  datum_vystaveni: string | null; // YYYY-MM-DD
  splatnost: string | null; // YYYY-MM-DD
  sazba_dph: number | null;
  zaklad_bez_dph: number | null;
  dph: number | null;
  celkem: number | null;
  predkontace_kod?: string | null; // zkratka předkontace v Pohodě, vybraná ručně na dokladu
  forma_uhrady?: PohodaFormaUhrady | null;
  popis?: string | null; // text k dokladu - čeho se to týká
  mena?: string | null; // kód cizí měny (EUR, GBP...), null/"CZK" = doklad je v korunách
  kurz?: number | null; // kurz ČNB k datu vystavení (Kč za `mnozstvi_meny` jednotek měny)
  mnozstvi_meny?: number | null; // základ kurzu dle ČNB, obvykle 1 (u některých měn 100)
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

/** Rozdělí "123456789/0100" na číslo účtu a kód banky - Pohoda chce tyhle dvě
 * hodnoty zvlášť. Vrátí null, když formát nesedí (ať se radši nic nepošle,
 * než aby šlo do Pohody napůl vyplněné platební spojení). */
export function parseUcet(ucet: string | null | undefined): { accountNo: string; bankCode: string } | null {
  if (!ucet) return null;
  const [accountNo, bankCode] = ucet.split("/").map((s) => s.trim());
  if (!accountNo || !bankCode) return null;
  return { accountNo, bankCode };
}

/** Převede částku v cizí měně na Kč podle kurzu ČNB (Kč za `mnozstvi` jednotek). */
function naKorunyPodleKurzu(castkaCizi: number | null, kurz: number | null, mnozstvi: number | null): number | null {
  if (castkaCizi == null || kurz == null) return null;
  return (castkaCizi * kurz) / (mnozstvi || 1);
}

function oneInvoiceItem(f: PohodaFaktura, index: number, invoiceType: "receivedInvoice" | "commitment"): string {
  const symVar = xmlEscape(f.cislo_dokladu || `DOKLAD${index}`);
  const dodavatel = xmlEscape(f.dodavatel || "Neznámý dodavatel");
  const datum = f.datum_vystaveni || "";
  const splatnost = f.splatnost || f.datum_vystaveni || "";
  const sazba = sazbaNazev(f.sazba_dph);

  const cizi = !!f.mena && f.mena !== "CZK" && f.kurz != null;
  // Když je doklad v cizí měně, zaklad_bez_dph/dph/celkem jsou částky V TÉ MĚNĚ
  // (tak, jak jsou vytištěné na dokladu) - pro homeCurrency (Kč) se přepočítávají
  // kurzem ČNB, pro foreignCurrency se posílají beze změny.
  const zaklad = castka(cizi ? naKorunyPodleKurzu(f.zaklad_bez_dph, f.kurz ?? null, f.mnozstvi_meny ?? null) : f.zaklad_bez_dph);
  const dphCastka = castka(cizi ? naKorunyPodleKurzu(f.dph, f.kurz ?? null, f.mnozstvi_meny ?? null) : f.dph);
  const cizaMenaRadek = cizi
    ? `\n          <inv:foreignCurrency>\n            <typ:unitPrice>${castka(f.zaklad_bez_dph)}</typ:unitPrice>\n            <typ:price>${castka(f.zaklad_bez_dph)}</typ:price>\n            <typ:priceVAT>${castka(f.dph)}</typ:priceVAT>\n          </inv:foreignCurrency>`
    : "";
  const cizaMenaSouhrn = cizi
    ? `\n        <inv:foreignCurrency>\n          <typ:currency>\n            <typ:ids>${xmlEscape(f.mena as string)}</typ:ids>\n          </typ:currency>\n          <typ:rate>${f.kurz}</typ:rate>\n          <typ:amount>${f.mnozstvi_meny || 1}</typ:amount>\n          <typ:priceSum>${castka(f.celkem)}</typ:priceSum>\n        </inv:foreignCurrency>`
    : "";
  const predkontace = f.predkontace_kod
    ? `\n        <inv:accounting>\n          <typ:ids>${xmlEscape(f.predkontace_kod)}</typ:ids>\n        </inv:accounting>`
    : "";
  const icoRadek = f.ico ? `\n            <typ:ico>${xmlEscape(f.ico)}</typ:ico>` : "";
  const dicRadek = f.dic ? `\n            <typ:dic>${xmlEscape(f.dic)}</typ:dic>` : "";
  const uliceRadek = f.ulice ? `\n            <typ:street>${xmlEscape(f.ulice)}</typ:street>` : "";
  const mestoRadek = f.mesto ? `\n            <typ:city>${xmlEscape(f.mesto)}</typ:city>` : "";
  const pscRadek = f.psc ? `\n            <typ:zip>${xmlEscape(f.psc)}</typ:zip>` : "";
  const text = xmlEscape(f.popis || `${f.dodavatel || "Neznámý dodavatel"}${f.cislo_dokladu ? ` - ${f.cislo_dokladu}` : ""}`);
  const forma = xmlEscape(f.forma_uhrady || "draft");
  // zahraniční účet (IBAN) do Pohody neposíláme - veřejné schéma umí jen
  // český formát číslo/kód banky, posílat IBAN napůl rozsekaný by XML pokazilo
  const ucet = cizi ? null : parseUcet(f.cislo_uctu);
  const ucetRadek = ucet
    ? `\n        <inv:paymentAccount>\n          <typ:accountNo>${xmlEscape(ucet.accountNo)}</typ:accountNo>\n          <typ:bankCode>${xmlEscape(ucet.bankCode)}</typ:bankCode>\n        </inv:paymentAccount>`
    : "";

  return `
  <dat:dataPackItem version="2.0" id="dokl-${index}">
    <inv:invoice version="2.0">
      <inv:invoiceHeader>
        <inv:invoiceType>${invoiceType}</inv:invoiceType>
        <inv:symVar>${symVar}</inv:symVar>
        <inv:originalDocument>${symVar}</inv:originalDocument>
        <inv:date>${datum}</inv:date>
        <inv:dateTax>${datum}</inv:dateTax>
        <inv:dateDue>${splatnost}</inv:dateDue>
        <inv:text>${text}</inv:text>${predkontace}
        <inv:partnerIdentity>
          <typ:address>
            <typ:company>${dodavatel}</typ:company>${icoRadek}${dicRadek}${uliceRadek}${mestoRadek}${pscRadek}
          </typ:address>
        </inv:partnerIdentity>
        <inv:paymentType>
          <typ:paymentType>${forma}</typ:paymentType>
        </inv:paymentType>${ucetRadek}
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
          </inv:homeCurrency>${cizaMenaRadek}
        </inv:invoiceItem>
      </inv:invoiceDetail>
      <inv:invoiceSummary>
        <inv:roundingDocument>math2one</inv:roundingDocument>${cizaMenaSouhrn}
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
