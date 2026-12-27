import "server-only";

import { createHash } from "node:crypto";

import { headers } from "next/headers";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Fixed-window rate limits, counted in Postgres (`check_rate_limit()`, migration
 * 20261225000000_security_hardening.sql) so they hold across every server
 * instance. Only server code can call it (service role).
 */
export const RATE_LIMITS = {
  loginPerEmail: { limit: 10, windowSeconds: 15 * 60 },
  loginPerIp: { limit: 30, windowSeconds: 15 * 60 },
  signupPerIp: { limit: 10, windowSeconds: 60 * 60 },
  resetPerEmail: { limit: 3, windowSeconds: 60 * 60 },
  resetPerIp: { limit: 10, windowSeconds: 60 * 60 },
  slipPerUser: { limit: 5, windowSeconds: 60 * 60 },
  leadPerIp: { limit: 5, windowSeconds: 60 * 60 },
  leadPerPhone: { limit: 3, windowSeconds: 24 * 60 * 60 },
} as const;

type Rule = { key: string; limit: number; windowSeconds: number };

export const TOO_MANY_ATTEMPTS =
  "Too many attempts. Please wait a few minutes and try again.";

/**
 * The client's IP. On Vercel `x-real-ip` / `x-forwarded-for` are set by the
 * platform (client values are overwritten), so they can't be spoofed there.
 */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  const ip =
    h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "";
  return ip.trim().slice(0, 64) || null;
}

/** Emails are hashed so the counters table never stores them. */
export function hashKey(value: string) {
  return createHash("sha256")
    .update(value.trim().toLowerCase())
    .digest("hex")
    .slice(0, 32);
}

/**
 * Counts one hit for every rule and returns true when any of them is over its
 * limit. Fails open (returns false) if the limiter itself is unavailable, so
 * an outage never locks students out.
 */
export async function isRateLimited(
  rules: (Rule | null | false | "")[],
): Promise<boolean> {
  const active = rules.filter((r): r is Rule => !!r);
  if (active.length === 0) return false;
  try {
    const supabase = createAdminClient();
    const results = await Promise.all(
      active.map((r) =>
        supabase.rpc("check_rate_limit", {
          p_key: r.key,
          p_limit: r.limit,
          p_window_seconds: r.windowSeconds,
        }),
      ),
    );
    for (const { error } of results) {
      if (error) console.error("[rate-limit] check failed:", error.message);
    }
    return results.some((r) => !r.error && r.data === false);
  } catch (error) {
    console.error("[rate-limit] unavailable:", error);
    return false;
  }
}
