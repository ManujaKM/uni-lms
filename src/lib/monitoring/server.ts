import "server-only";

import * as Sentry from "@sentry/nextjs";
import { track } from "@vercel/analytics/server";
import { headers } from "next/headers";
import { after } from "next/server";

import type {
  AnalyticsEventName,
  AnalyticsEvents,
} from "@/lib/monitoring/events";

/**
 * Sends a custom analytics event after the response is sent (never slows the
 * action down, never throws). Only call from server actions or route handlers:
 * it reads the request headers to link the event to the visitor's session.
 */
export function trackServerEvent<E extends AnalyticsEventName>(
  name: E,
  /** The properties, or a function that looks them up after the response. */
  props: AnalyticsEvents[E] | (() => Promise<AnalyticsEvents[E] | null>),
) {
  after(async () => {
    try {
      const data = typeof props === "function" ? await props() : props;
      if (!data) return;
      await track(name, data, { headers: await headers() });
    } catch (error) {
      console.warn(`[analytics] ${name} not sent:`, error);
    }
  });
}

/**
 * Reports a handled error (one we turn into a friendly message) to Sentry, with
 * a short context tag. Unhandled errors are reported by instrumentation.ts.
 * Personal data is scrubbed in the Sentry configs (src/lib/monitoring/scrub.ts).
 */
export function reportError(
  area: string,
  action: string,
  error: unknown,
  extra?: Record<string, string | number | boolean | null | undefined>,
) {
  console.error(`[${area}] ${action}:`, error);
  Sentry.captureException(toError(error), {
    tags: { area, action },
    extra,
  });
}

/** Supabase errors are plain objects: turn them into Errors for better grouping. */
function toError(error: unknown): unknown {
  if (error instanceof Error || !error || typeof error !== "object") {
    return error;
  }
  const e = error as { message?: unknown; code?: unknown };
  const err = new Error(
    typeof e.message === "string" ? e.message : "Unknown error",
  );
  if (typeof e.code === "string") err.name = `SupabaseError ${e.code}`;
  return err;
}
