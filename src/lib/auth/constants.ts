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

/** Chosen when the student's programme is not in the list; they type it instead. */
export const OTHER_PROGRAMME = "Other";

/**
 * Degree programmes offered for each university (shown after the student picks a
 * university). Edit freely: stored as plain text, so changing this list never
 * breaks existing profiles. "Other" is always added at the end.
 */
export const DEGREE_PROGRAMMES: Record<University, readonly string[]> = {
  UCSC: [
    "Computer Science",
    "Software Engineering",
    "Information Systems",
    "Bachelor of Information Technology (BIT)",
  ],
  "University of Moratuwa": [
    "Computer Science and Engineering",
    "Information Technology",
    "Information Technology and Management",
    "Artificial Intelligence",
  ],
  "University of Kelaniya": [
    "Computer Science",
    "Software Engineering",
    "Information Technology",
    "Management and Information Technology",
  ],
  SLIIT: [
    "Information Technology",
    "Software Engineering",
    "Computer Systems and Network Engineering",
    "Information Systems Engineering",
    "Data Science",
    "Cyber Security",
    "Interactive Media",
  ],
  NSBM: [
    "Computer Science",
    "Software Engineering",
    "Computer Networks",
    "Management Information Systems",
    "Data Science",
  ],
  IIT: [
    "Computer Science",
    "Software Engineering",
    "Artificial Intelligence and Data Science",
    "Business Information Systems",
  ],
  Other: [
    "Computer Science",
    "Software Engineering",
    "Information Technology",
    "Information Systems",
  ],
};

export function programmesFor(university: string | null | undefined) {
  return university && university in DEGREE_PROGRAMMES
    ? DEGREE_PROGRAMMES[university as University]
    : [];
}

/**
 * Split a stored programme into the two form fields: a listed one selects it,
 * anything else becomes "Other" + the typed text.
 */
export function programmeFormValues(
  university: string | null | undefined,
  programme: string | null | undefined,
) {
  if (!programme)
    return { degreeProgramme: undefined, degreeProgrammeOther: undefined };
  return programmesFor(university).includes(programme)
    ? { degreeProgramme: programme, degreeProgrammeOther: undefined }
    : { degreeProgramme: OTHER_PROGRAMME, degreeProgrammeOther: programme };
}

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
