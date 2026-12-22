// Sentry for the Node.js server (Server Components, server actions, route handlers, proxy).
// Loaded by src/instrumentation.ts. Without SENTRY_DSN nothing is sent.
import * as Sentry from "@sentry/nextjs";

import { sentryPrivacyOptions } from "@/lib/monitoring/scrub";

const isProduction = process.env.NODE_ENV === "production";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: isProduction ? 0.1 : 1.0,
  // Only warnings and errors from console (info logs could hold user data).
  integrations: [
    Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] }),
  ],
  ...sentryPrivacyOptions,
});
