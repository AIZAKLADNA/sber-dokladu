import type { getSupabase } from "@/lib/supabase";

export type MoznaDuplicita = {
  id: string;
  drive_file_url: string | null;
  datum_vystaveni: string | null;
  celkem: number | null;
  stav: string;
};

/**
 * Hledá existující doklad se stejným dodavatelem a číslem dokladu (v rámci
 * stejného typu - faktura/účtenka). Kontroluje jen, když je vyplněné obojí -
 * samotné číslo dokladu by mohlo náhodou kolidovat mezi různými dodavateli.
 */
export async function najitDuplicitu(
  supabase: ReturnType<typeof getSupabase>,
  params: { typ: string; dodavatel: string | null; cislo_dokladu: string | null }
): Promise<MoznaDuplicita | null> {
  const { typ, dodavatel, cislo_dokladu } = params;
  if (!dodavatel || !cislo_dokladu) return null;

  const { data } = await supabase
    .from("doklady")
    .select("id, drive_file_url, datum_vystaveni, celkem, stav")
    .eq("typ", typ)
    .eq("dodavatel", dodavatel)
    .eq("cislo_dokladu", cislo_dokladu)
    .limit(1)
    .maybeSingle();

  return data ?? null;
}
