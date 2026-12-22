import type { LessonType } from "@/types";

/** "Rs. 4,500" (or "Free" for 0). */
export function formatLkr(amount: number) {
  if (amount === 0) return "Free";
  return `Rs. ${amount.toLocaleString("en-LK")}`;
}

export function yearLabel(year: number) {
  return `Year ${year}`;
}

export function semesterLabel(semester: number) {
  return `Semester ${semester}`;
}

export const LESSON_TYPE_LABEL: Record<LessonType, string> = {
  video: "Video",
  pdf: "PDF notes",
  live: "Live class",
};

/** "Sat 10 Jan, 7:00 pm" in Sri Lanka time. */
export function formatLiveAt(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour12: true,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

/** Plain-text excerpt for cards and meta descriptions. */
export function excerpt(text: string | null | undefined, max = 155) {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** "21 Dec 2026, 3:45 pm" in Sri Lanka time. */
export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour12: true,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

/** "21 Dec 2026". Accepts a timestamp or a plain "YYYY-MM-DD" date. */
export function formatDate(value: string) {
  const plainDate = /^\d{4}-\d{2}-\d{2}$/.test(value);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: plainDate ? "UTC" : "Asia/Colombo",
  }).format(new Date(plainDate ? `${value}T00:00:00Z` : value));
}

/** "SCS1301 · 4 credits" (only the parts the course has), or "". */
export function courseCodeLine(course: {
  code?: string | null;
  credits?: number | null;
}) {
  return [
    course.code,
    course.credits
      ? `${course.credits} ${course.credits === 1 ? "credit" : "credits"}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
