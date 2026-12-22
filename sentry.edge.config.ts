// Sentry for the edge runtime (only used if a route opts into `runtime = "edge"`).
// Loaded by src/instrumentation.ts. Without SENTRY_DSN nothing is sent.
import * as Sentry from "@sentry/nextjs";

import { sentryPrivacyOptions } from "@/lib/monitoring/scrub";

const isProduction = process.env.NODE_ENV === "production";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: isProduction ? 0.1 : 1.0,
  integrations: [
    Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] }),
  ],
  ...sentryPrivacyOptions,
});
