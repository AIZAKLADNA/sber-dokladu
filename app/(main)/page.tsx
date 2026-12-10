import { getSupabase } from "@/lib/supabase";
import { InboxList } from "@/components/InboxList";

export const dynamic = "force-dynamic";

type DokladRow = {
  id: string;
  typ: "faktura" | "uctenka";
  dodavatel: string | null;
  datum_vystaveni: string | null;
  celkem: number | null;
  zdroj: string;
};

async function getPending(): Promise<DokladRow[]> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("doklady")
      .select("id, typ, dodavatel, datum_vystaveni, celkem, zdroj")
      .eq("stav", "ke_kontrole")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  } catch {
    // Supabase ještě nemusí mít tabulku založenou (viz schema.sql) –
    // appka ať se v tom případě nezhroutí, jen ukáže prázdný seznam.
    return [];
  }
}

export default async function InboxPage() {
  const rows = await getPending();

  return (
    <>
      <h1 className="big-title">Čeká na vyřízení</h1>
      <div className="page-head" style={{ marginBottom: 14 }}>
        <p>{rows.length} {rows.length === 1 ? "položka čeká" : "položek čeká"} na tvé schválení</p>
      </div>
      <div className="card">
        {rows.length === 0 && (
          <p style={{ fontSize: 13, color: "var(--ink-faint)", margin: 0 }}>
            Žádné doklady ke schválení — nový přidáš tlačítkem „Nahrát doklad".
          </p>
        )}
        <InboxList rows={rows} />
      </div>
    </>
  );
}
