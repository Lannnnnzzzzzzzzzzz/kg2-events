import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Client dengan service role key. Hanya boleh dipakai di server
// (route handler dan server action), tidak pernah di browser.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
