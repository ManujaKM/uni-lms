// Browser error tracking. NEXT_PUBLIC_SENTRY_DSN is filled from SENTRY_DSN at
// build time (next.config.ts); without it nothing is loaded or sent.
//
// The Sentry SDK (~40 KB gzip) is loaded when the browser is idle instead of
// with every page, because most students are on phones with mobile data.
// Errors that happen before it loads are kept and sent once it is ready.
// Session Replay is off: more JavaScript, and it records what students do.

type Pending = { error: unknown };

if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  const pending: Pending[] = [];
  const onError = (e: ErrorEvent) =>
    pending.push({ error: e.error ?? e.message });
  const onRejection = (e: PromiseRejectionEvent) =>
    pending.push({ error: e.reason });
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  const load = () =>
    import("@/lib/monitoring/sentry-client").then(({ initSentry }) => {
      const Sentry = initSentry();
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      for (const { error } of pending.splice(0)) Sentry.captureException(error);
    });

  if ("requestIdleCallback" in window) {
    requestIdleCallback(() => void load(), { timeout: 5000 });
  } else {
    setTimeout(() => void load(), 3000);
  }
}
