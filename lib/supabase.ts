import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Both values are public by design: they ship to every visitor's browser.
// The database stays safe because of the row-level security rules in supabase/schema.sql.
// Never put the secret (service role) key here — it bypasses those rules.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** null when .env.local (or Vercel's environment variables) hasn't been set up yet. */
export const supabase: SupabaseClient | null =
  url && publishableKey ? createClient(url, publishableKey) : null;

/** One saved split, as stored in the public.splits table. */
export type SavedSplit = {
  id: string;
  user_id: string;
  note: string | null;
  bill_cents: number;
  tip_percent: number;
  people: number;
  tip_cents: number;
  total_cents: number;
  per_person_cents: number;
  created_at: string;
};
