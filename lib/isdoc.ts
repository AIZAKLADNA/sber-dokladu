import { XMLParser } from "fast-xml-parser";
import type { ExtractedDoklad } from "@/lib/gemini";

/**
 * Parsuje ISDOC (strukturovaná elektronická faktura, isdoc.cz) do stejného
 * tvaru jako výstup z Gemini, aby appka mohla obě cesty zpracovat stejně.
 *
 * POZOR: ISDOC schéma má několik verzí a dodavatelé se v detailech liší –
 * tohle je první verze podle veřejné specifikace, ale je potřeba ji ověřit
 * na reálném souboru od vašich skutečných dodavatelů a podle toho doladit
 * přesné cesty k polím.
 */
export function parseIsdoc(xml: string): ExtractedDoklad {
  const parser = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true });
  const doc = parser.parse(xml);
  const invoice = doc?.Invoice ?? doc;

  const dodavatel: string | null =
    invoice?.AccountingSupplierParty?.Party?.PartyName?.Name ??
    invoice?.AccountingSupplierParty?.Party?.PartyIdentification?.Name ??
    null;

  const ico: string | null =
    invoice?.AccountingSupplierParty?.Party?.PartyIdentification?.ID != null
      ? String(invoice.AccountingSupplierParty.Party.PartyIdentification.ID)
      : null;
  const dic: string | null =
    invoice?.AccountingSupplierParty?.Party?.PartyTaxScheme?.CompanyID != null
      ? String(invoice.AccountingSupplierParty.Party.PartyTaxScheme.CompanyID)
      : null;

  const adresa = invoice?.AccountingSupplierParty?.Party?.PostalAddress;
  const ulice: string | null =
    adresa?.StreetName != null
      ? `${adresa.StreetName}${adresa.BuildingNumber ? ` ${adresa.BuildingNumber}` : ""}`
      : null;
  const mesto: string | null = adresa?.CityName != null ? String(adresa.CityName) : null;
  const psc: string | null = adresa?.PostalZone != null ? String(adresa.PostalZone) : null;

  const cislo_dokladu: string | null = invoice?.ID != null ? String(invoice.ID) : null;
  const datum_vystaveni: string | null = invoice?.IssueDate ?? null;
  const splatnost: string | null = invoice?.DueDate ?? null;

  const num = (v: unknown): number | null => {
    if (v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const zaklad_bez_dph = num(invoice?.LegalMonetaryTotal?.TaxExclusiveAmount);
  const celkem = num(invoice?.LegalMonetaryTotal?.TaxInclusiveAmount);
  const dphVypocitane =
    zaklad_bez_dph != null && celkem != null ? Math.round((celkem - zaklad_bez_dph) * 100) / 100 : null;

  let sazba_dph: number | null = null;
  const taxSubTotal = invoice?.TaxTotal?.TaxSubTotal;
  const firstRate = Array.isArray(taxSubTotal) ? taxSubTotal[0] : taxSubTotal;
  if (firstRate?.TaxCategory?.Percent != null) {
    sazba_dph = num(firstRate.TaxCategory.Percent);
  }

  return {
    dodavatel,
    ico,
    dic,
    ulice,
    mesto,
    psc,
    cislo_dokladu,
    datum_vystaveni,
    splatnost,
    sazba_dph,
    zaklad_bez_dph,
    dph: dphVypocitane,
    celkem,
  };
}
