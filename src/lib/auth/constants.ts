export const UNIVERSITIES = [
  "UCSC",
  "University of Moratuwa",
  "University of Kelaniya",
  "SLIIT",
  "NSBM",
  "IIT",
  "Other",
] as const;

export type University = (typeof UNIVERSITIES)[number];

/** Routes that need a signed-in user. */
export const PROTECTED_PREFIXES = [
  "/dashboard",
  "/admin",
  "/complete-profile",
  "/enroll",
  "/learn",
] as const;

/** Routes that need an admin. */
export const ADMIN_PREFIX = "/admin";

/** Auth pages that signed-in users should skip. */
export const GUEST_ONLY_PATHS = ["/login", "/signup", "/forgot-password"];

export const DEFAULT_AFTER_LOGIN = "/dashboard";

export function matchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Only allow same-site relative paths as redirect targets, so ?next= can't be
 * used to send users to another site (open redirect).
 */
export function safeNext(
  next: string | null | undefined,
  fallback: string = DEFAULT_AFTER_LOGIN,
): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  if (next.includes("\\") || /[\u0000-\u001f]/.test(next)) return fallback;
  return next;
}

/**
 * Errors passed between pages as ?error=<code>. Only known codes are shown,
 * so a crafted URL cannot display arbitrary text on our pages.
 */
export const AUTH_ERRORS = {
  link_invalid: "That link is invalid or has expired. Please try again.",
  oauth_failed: "Google sign-in failed. Please try again.",
  oauth_unavailable: "Google sign-in is not available right now.",
  session_ended:
    "You were signed out because your account was used on more than 2 devices. Sign in again to continue here.",
} as const;

/** ?error= code used when the device limit signed this browser out. */
export const SESSION_ENDED = "session_ended";

export type AuthErrorCode = keyof typeof AUTH_ERRORS;

export function authErrorMessage(code: string | null | undefined) {
  return code && code in AUTH_ERRORS
    ? AUTH_ERRORS[code as AuthErrorCode]
    : undefined;
}

/** "+94771234567" -> "077 123 4567" (other values unchanged). */
export function displayPhone(phone: string | null | undefined) {
  if (!phone) return "";
  return phone.replace(/^\+94(\d{2})(\d{3})(\d{4})$/, "0$1 $2 $3");
}
