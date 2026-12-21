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
