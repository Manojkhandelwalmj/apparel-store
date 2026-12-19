import { createClient } from "@supabase/supabase-js";

// Server-only client using Service Role Key (bypasses RLS for checkout & admin actions)
// NEVER import this file into any "use client" component
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}