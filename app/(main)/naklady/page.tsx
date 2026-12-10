import { getSupabase } from "@/lib/supabase";
import type { KpiDoklad } from "@/lib/kpi";
import { NakladyClient } from "@/components/NakladyClient";

export const dynamic = "force-dynamic";

async function getFakturyForKpi(): Promise<KpiDoklad[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("doklady")
      .select("id, typ, dodavatel, datum_vystaveni, splatnost, celkem, zaklad_bez_dph, dph, zaplaceno, stav")
      .eq("typ", "faktura");
    if (error) throw error;
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function NakladyPage() {
  const rows = await getFakturyForKpi();

  return (
    <>
      <h1 className="big-title">Náklady</h1>
      <NakladyClient rows={rows} />
    </>
  );
}
