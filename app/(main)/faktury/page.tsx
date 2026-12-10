import { getSupabase } from "@/lib/supabase";
import { groupByMonth, type DokladRow } from "@/lib/doklady";
import { DokladyBrowser } from "@/components/DokladyBrowser";

export const dynamic = "force-dynamic";

async function getFaktury(): Promise<DokladRow[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("doklady")
      .select("id, dodavatel, cislo_dokladu, datum_vystaveni, splatnost, celkem, stav, zaplaceno, created_at")
      .eq("typ", "faktura")
      .order("datum_vystaveni", { ascending: false });
    if (error) throw error;
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function FakturyPage() {
  const rows = await getFaktury();
  const months = groupByMonth(rows);

  return (
    <>
      <h1 className="big-title">Faktury</h1>
      <DokladyBrowser months={months} showPohodaExport typ="faktura" />
    </>
  );
}
