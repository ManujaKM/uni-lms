import { NextResponse, type NextRequest } from "next/server";

import { safeNext } from "@/lib/auth/constants";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth (Google) and PKCE email links land here with ?code=. Exchange it for
 * a session cookie, then continue to ?next=.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }

  // OAuth errors come back as ?error=...; email link errors as missing/bad code.
  const isOAuthError = searchParams.has("error") && !code;
  const target = next === "/reset-password" ? "/forgot-password" : "/login";
  const errorCode = isOAuthError ? "oauth_failed" : "link_invalid";
  return NextResponse.redirect(new URL(`${target}?error=${errorCode}`, origin));
}
