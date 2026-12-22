/**
 * Report an error from a client component (error boundaries). Loads the Sentry
 * SDK on demand so error pages don't add it to every page's JavaScript.
 */
export function captureClientError(error: unknown) {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
  void import("@/lib/monitoring/sentry-client").then(({ initSentry }) =>
    initSentry().captureException(error),
  );
}
