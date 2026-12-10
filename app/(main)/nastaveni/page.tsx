import { getSupabase } from "@/lib/supabase";
import { NastaveniClient } from "@/components/NastaveniClient";

export const dynamic = "force-dynamic";

async function getData() {
  const supabase = getSupabase();

  const [strediskaRes, mapaRes, dokladyRes] = await Promise.all([
    supabase.from("strediska").select("id, nazev, pohoda_kod, poznamka").order("nazev"),
    supabase.from("dodavatele_stredisko").select("dodavatel, stredisko"),
    supabase.from("doklady").select("dodavatel").not("dodavatel", "is", null),
  ]);

  const strediska = strediskaRes.data ?? [];
  const mapa = mapaRes.data ?? [];
  const dodavateleSet = new Set((dokladyRes.data ?? []).map((d) => d.dodavatel as string));
  const dodavatele = Array.from(dodavateleSet).sort((a, b) => a.localeCompare(b, "cs"));

  return { strediska, mapa, dodavatele };
}

export default async function NastaveniPage() {
  const { strediska, mapa, dodavatele } = await getData();

  return (
    <>
      <h1 className="big-title">Nastavení</h1>
      <NastaveniClient strediska={strediska} mapa={mapa} dodavatele={dodavatele} />
    </>
  );
}
