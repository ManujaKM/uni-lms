import "server-only";

import { createClient } from "@supabase/supabase-js";

import { publicEnv, requireEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Service-role client. BYPASSES Row Level Security.
 *
 * Only for trusted server code (payment webhooks, admin jobs). Never import
 * this from a Client Component; the `server-only` import makes that a build
 * error. Always check authorization yourself before using it.
 */
export function createAdminClient() {
  return createClient<Database>(
    publicEnv.supabaseUrl(),
    requireEnv(
      "SUPABASE_SERVICE_ROLE_KEY",
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
