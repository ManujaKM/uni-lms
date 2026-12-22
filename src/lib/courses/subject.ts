import type { Course } from "@/types";

/**
 * Card artwork for a course: a short symbol on a tinted header. Both come from
 * the course row (`symbol`, `tint`, set in the admin course form); courses
 * without them get their code/initials on a neutral tint.
 */
export type CourseArtStyle = {
  symbol: string;
  /** "#RRGGBB" background for the card header. */
  tint: string;
};

export const DEFAULT_TINT = "#EEF0F4";

const HEX = /^#[0-9a-f]{6}$/i;

function initials(title: string) {
  const words = title
    .split(/\s+/)
    .filter((w) => w && !/^(and|of|the|for|to|in|with|a|an)$/i.test(w));
  return (
    words
      .slice(0, 3)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "{ }"
  );
}

export function courseArt(
  course: Pick<Course, "title"> &
    Partial<Pick<Course, "symbol" | "tint" | "short_code">>,
): CourseArtStyle {
  const symbol =
    course.symbol?.trim() ||
    (course.short_code && course.short_code.length <= 4
      ? course.short_code
      : initials(course.title));
  const tint =
    course.tint && HEX.test(course.tint) ? course.tint : DEFAULT_TINT;
  return { symbol, tint };
}

/** "Crash course" when the title says so, otherwise a full-semester course. */
export function courseKind(course: Pick<Course, "title" | "slug">) {
  return /crash|revision|exam[- ]prep/i.test(`${course.title} ${course.slug}`)
    ? "Crash course"
    : "Full semester";
}
