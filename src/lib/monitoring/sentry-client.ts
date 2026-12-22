// Browser Sentry, loaded lazily by src/instrumentation-client.ts once the page
// is idle, so the SDK isn't part of the JavaScript every page needs first.
// Named imports only, so unused parts (Session Replay, tracing) are left out.
import { captureException, init } from "@sentry/nextjs";

import { sentryPrivacyOptions } from "@/lib/monitoring/scrub";

let started = false;

export function initSentry() {
  if (!started) {
    started = true;
    init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      // Page speed comes from Vercel Speed Insights; browser tracing is left
      // out (bundleSizeOptimizations.excludeTracing.client).
      ...sentryPrivacyOptions,
    });
  }
  return { captureException };
}
