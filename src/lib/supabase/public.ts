import "server-only";

import { createClient } from "@supabase/supabase-js";

import { publicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Cookie-free Supabase client that always acts as an anonymous visitor.
 *
 * Safe to use inside "use cache" functions (it never reads the request), and
 * RLS still applies: it only sees published courses, outlines and free
 * previews. Use the cookie-based client in ./server.ts for anything that
 * depends on who is signed in.
 */
export function createPublicClient() {
  return createClient<Database>(
    publicEnv.supabaseUrl(),
    publicEnv.supabaseAnonKey(),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
