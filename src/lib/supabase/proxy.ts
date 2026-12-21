import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  ADMIN_PREFIX,
  DEFAULT_AFTER_LOGIN,
  GUEST_ONLY_PATHS,
  PROTECTED_PREFIXES,
  SESSION_ENDED,
  matchesPrefix,
} from "@/lib/auth/constants";
import type { Database } from "@/types/database";

/**
 * Runs on every request (from src/proxy.ts):
 *  1. Refreshes the Supabase session and writes updated cookies to both the
 *     request (for Server Components) and the response (for the browser).
 *  2. Enforces the device limit (max 2 sessions per student): a session
 *     revoked by a newer sign-in is signed out here.
 *  3. Redirects signed-out users away from protected routes, and non-admins
 *     away from /admin.
 *
 * This is the first line of defence only. Layouts, pages and server actions
 * must still check auth/enrollment themselves (see src/lib/auth/session.ts).
 */
/** Client IP as set by the platform (Vercel overwrites these headers). */
function clientIp(request: NextRequest) {
  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0] ??
    "";
  return ip.trim().slice(0, 64) || undefined;
}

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

  // Device limit: register this session (first request after sign-in) and
  // check it was not signed out by a newer sign-in on a 3rd device. If the
  // check itself fails (network, migration missing) we let the request through;
  // the database still refuses paid content to a revoked session.
  if (userId) {
    const { data: active, error } = await supabase.rpc("register_session", {
      p_user_agent: request.headers.get("user-agent")?.slice(0, 300),
      p_ip: clientIp(request),
    });
    if (!error && active === false) {
      await supabase.auth.signOut({ scope: "local" });
      return redirectTo(`/login?error=${SESSION_ENDED}`);
    }
  }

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
