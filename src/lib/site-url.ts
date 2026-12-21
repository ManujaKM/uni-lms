import "server-only";

import { headers } from "next/headers";

/**
 * Absolute base URL for auth redirects (email links, OAuth callback).
 * Prefers NEXT_PUBLIC_SITE_URL; falls back to the request host in development.
 * On Vercel preview deployments it always uses the preview's own host, so
 * logging in on a preview returns to that preview, not to production.
 * Supabase only redirects to URLs in its Redirect URLs allow-list.
 */
export async function getSiteUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured && process.env.VERCEL_ENV !== "preview") {
    return configured.replace(/\/+$/, "");
  }

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
