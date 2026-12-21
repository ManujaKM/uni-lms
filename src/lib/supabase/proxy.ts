import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  ADMIN_PREFIX,
  DEFAULT_AFTER_LOGIN,
  GUEST_ONLY_PATHS,
  PROTECTED_PREFIXES,
  matchesPrefix,
} from "@/lib/auth/constants";
import type { Database } from "@/types/database";

/**
 * Runs on every request (from src/proxy.ts):
 *  1. Refreshes the Supabase session and writes updated cookies to both the
 *     request (for Server Components) and the response (for the browser).
 *  2. Redirects signed-out users away from protected routes, and non-admins
 *     away from /admin.
 *
 * This is the first line of defence only. Layouts, pages and server actions
 * must still check auth/enrollment themselves (see src/lib/auth/session.ts).
 */
export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Let the site load before Supabase is configured (e.g. a fresh clone).
  if (!url || !anonKey) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // Stop CDNs caching responses that set auth cookies.
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  // Do not put code between createServerClient and getClaims(): it can cause
  // users to be logged out at random. getClaims() validates the JWT.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  const { pathname, search } = request.nextUrl;

  /** Redirect while keeping any refreshed auth cookies. */
  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  const isProtected = PROTECTED_PREFIXES.some((p) =>
    matchesPrefix(pathname, p),
  );

  if (isProtected && !userId) {
    const next = encodeURIComponent(pathname + search);
    return redirectTo(`/login?next=${next}`);
  }

  if (userId && matchesPrefix(pathname, ADMIN_PREFIX)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();
    if (profile?.role !== "admin") return redirectTo(DEFAULT_AFTER_LOGIN);
  }

  if (userId && GUEST_ONLY_PATHS.includes(pathname)) {
    return redirectTo(DEFAULT_AFTER_LOGIN);
  }

  return response;
}
