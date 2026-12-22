/**
 * Removes personal data before anything is sent to Sentry (errors, traces,
 * breadcrumbs, logs). Used by every Sentry config (browser, server, edge).
 *
 * - Keys that name personal data (email, phone, name, bank/account details,
 *   passwords, tokens, cookies, slips) have their values replaced.
 * - In any remaining string, email addresses, Sri Lankan phone numbers and long
 *   digit runs (bank account numbers) are masked.
 * - Request cookies, headers, bodies and the Sentry user are dropped.
 */

const SENSITIVE_KEY =
  /e-?mail|phone|mobile|tel\b|full_?name|first_?name|last_?name|^name$|bank|account|branch|password|passwd|secret|token|authorization|cookie|session|slip|reference|ip_?address|address/i;

// Also URL-encoded ("%40").
const EMAIL = /[A-Z0-9._%+-]+(?:@|%40)[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// +94 7X XXX XXXX, 0094..., 07X XXX XXXX (spaces/dashes allowed)
const LK_PHONE =
  /(?:\+|00)?94[\s-]?7\d(?:[\s-]?\d){7}|\b07\d(?:[\s-]?\d){7}\b/g;
// 8+ digits in a row (bank account numbers, card-like numbers)
const LONG_DIGITS = /\b\d{8,}\b/g;

const FILTERED = "[Filtered]";

export function scrubString(value: string): string {
  return value
    .replace(EMAIL, "[email]")
    .replace(LK_PHONE, "[phone]")
    .replace(LONG_DIGITS, "[number]");
}

/** Deep copy with personal data removed. */
export function scrubValue(value: unknown, depth = 0): unknown {
  if (depth > 8) return FILTERED;
  if (typeof value === "string") return scrubString(value);
  if (Array.isArray(value)) return value.map((v) => scrubValue(v, depth + 1));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value)) {
      out[key] = SENSITIVE_KEY.test(key) ? FILTERED : scrubValue(v, depth + 1);
    }
    return out;
  }
  return value;
}

type RequestLike = {
  url?: string;
  query_string?: unknown;
  cookies?: unknown;
  headers?: unknown;
  data?: unknown;
  env?: unknown;
};

type ScrubbableEvent = {
  user?: unknown;
  request?: RequestLike;
  message?: string;
  extra?: Record<string, unknown>;
  contexts?: Record<string, unknown>;
  tags?: Record<string, unknown>;
  breadcrumbs?: unknown[];
  exception?: { values?: { value?: string }[] };
  logentry?: { message?: string; params?: unknown[] };
  spans?: { description?: string; data?: Record<string, unknown> }[];
  transaction?: string;
};

/** For beforeSend / beforeSendTransaction. Mutates and returns the event. */
export function scrubEvent<T extends ScrubbableEvent>(event: T): T {
  delete event.user;
  if (event.request) {
    const { url, query_string } = event.request;
    event.request = {
      url: url ? scrubString(url) : undefined,
      query_string: query_string ? scrubValue(query_string) : undefined,
    };
  }
  if (event.message) event.message = scrubString(event.message);
  if (event.transaction) event.transaction = scrubString(event.transaction);
  if (event.logentry?.message) {
    event.logentry.message = scrubString(event.logentry.message);
    event.logentry.params = scrubValue(event.logentry.params) as unknown[];
  }
  for (const ex of event.exception?.values ?? []) {
    if (ex.value) ex.value = scrubString(ex.value);
  }
  if (event.extra) event.extra = scrubValue(event.extra) as T["extra"];
  if (event.contexts)
    event.contexts = scrubValue(event.contexts) as T["contexts"];
  if (event.tags) event.tags = scrubValue(event.tags) as T["tags"];
  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs.map((b) => scrubValue(b));
  }
  for (const span of event.spans ?? []) {
    if (span.description) span.description = scrubString(span.description);
    if (span.data) span.data = scrubValue(span.data) as Record<string, unknown>;
  }
  return event;
}

/** For beforeBreadcrumb. */
export function scrubBreadcrumb<
  T extends { message?: string; data?: Record<string, unknown> },
>(crumb: T): T {
  if (crumb.message) crumb.message = scrubString(crumb.message);
  if (crumb.data) crumb.data = scrubValue(crumb.data) as T["data"];
  return crumb;
}

/** For beforeSendLog. */
export function scrubLog<
  T extends { message: unknown; attributes?: Record<string, unknown> },
>(log: T): T {
  if (typeof log.message === "string") log.message = scrubString(log.message);
  if (log.attributes) {
    log.attributes = scrubValue(log.attributes) as T["attributes"];
  }
  return log;
}

/** Options shared by all three Sentry.init() calls. */
export const sentryPrivacyOptions = {
  sendDefaultPii: false,
  beforeSend: scrubEvent,
  beforeSendTransaction: scrubEvent,
  beforeBreadcrumb: scrubBreadcrumb,
  beforeSendLog: scrubLog,
};
