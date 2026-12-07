import { createClient } from "@supabase/supabase-js";

export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Chybí proměnná prostředí SUPABASE_URL nebo SUPABASE_SECRET_KEY.");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
