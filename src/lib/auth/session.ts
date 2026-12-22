import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export type AuthUser = {
  id: string;
  email: string | null;
  /** How the account was created: "email", "google", ... */
  provider: string | null;
};

/**
 * The signed-in user, verified from the JWT (getClaims), or null.
 * Cached per request so many components can call it cheaply.
 */
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const claimedEmail = data.claims.email;
  const provider = data.claims.app_metadata?.provider;
  return {
    id: data.claims.sub,
    email: typeof claimedEmail === "string" ? claimedEmail : null,
    provider: typeof provider === "string" ? provider : null,
  };
});

/** The signed-in user's profile row, or null. Cached per request. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getAuthUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  return data;
});

export function isProfileComplete(profile: Profile) {
  return Boolean(
    profile.full_name &&
    profile.phone &&
    profile.university &&
    profile.degree_programme,
  );
}

/** Redirects to /login unless signed in. Use in protected layouts/actions. */
export async function requireUser(next = "/dashboard"): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Redirects unless the signed-in user is an admin. */
export async function requireAdmin(): Promise<Profile> {
  await requireUser("/admin");
  const profile = await getProfile();
  if (profile?.role !== "admin") redirect("/dashboard");
  return profile;
}
