import { getSupabase } from "@/lib/supabase";
import { NastaveniClient } from "@/components/NastaveniClient";

export const dynamic = "force-dynamic";

async function getData() {
  const supabase = getSupabase();

  const [strediskaRes, udajeRes, dokladyRes] = await Promise.all([
    supabase.from("strediska").select("id, nazev, pohoda_kod, poznamka").order("nazev"),
    supabase.from("dodavatele_stredisko").select("dodavatel, stredisko, cislo_uctu, ulice, mesto, psc"),
    supabase.from("doklady").select("dodavatel").not("dodavatel", "is", null),
  ]);

  const strediska = strediskaRes.data ?? [];
  const udaje = udajeRes.data ?? [];
  const dodavateleSet = new Set((dokladyRes.data ?? []).map((d) => d.dodavatel as string));
  const dodavatele = Array.from(dodavateleSet).sort((a, b) => a.localeCompare(b, "cs"));

  return { strediska, udaje, dodavatele };
}

export default async function NastaveniPage() {
  const { strediska, udaje, dodavatele } = await getData();

  return (
    <>
      <h1 className="big-title">Nastavení</h1>
      <NastaveniClient strediska={strediska} udaje={udaje} dodavatele={dodavatele} />
    </>
  );
}
