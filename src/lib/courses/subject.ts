import type { Course } from "@/types";

/**
 * Card artwork for a course: a big symbol on a subject tint. There is no
 * subject column yet, so it is read from the short code, slug and title.
 */
export type Subject = {
  symbol: string;
  /** Tailwind classes for the tint background and the symbol colour. */
  tint: string;
  ink: string;
};

const SUBJECTS: { test: RegExp; subject: Subject }[] = [
  {
    test: /\bdsa\b|data[- ]structures?|algorithms?/i,
    subject: { symbol: "DSA", tint: "bg-primary-soft", ink: "text-primary" },
  },
  {
    test: /\boop\b|object[- ]oriented|\bjava\b/i,
    subject: { symbol: "OOP", tint: "bg-[#F1EAFF]", ink: "text-[#6D3FD4]" },
  },
  {
    test: /\bdb(ms)?\b|database|\bsql\b/i,
    subject: { symbol: "DB", tint: "bg-[#E3F5F1]", ink: "text-[#0B7A66]" },
  },
  {
    test: /logic|digital|boolean/i,
    subject: { symbol: "∧∨", tint: "bg-[#FDEBEE]", ink: "text-[#B4233F]" },
  },
  {
    test: /math|calculus|statistic|discrete|algebra|probability/i,
    subject: { symbol: "Σ", tint: "bg-[#FFF3DF]", ink: "text-[#A15C07]" },
  },
  {
    test: /\bc[- ]?prog|programming[- ](fundamentals[- ])?(with|in)[- ]c\b|\bc\b/i,
    subject: { symbol: "C", tint: "bg-[#E6F1FB]", ink: "text-[#155E9C]" },
  },
];

const DEFAULT_SUBJECT: Subject = {
  symbol: "{ }",
  tint: "bg-[#EEF0F6]",
  ink: "text-[#3A4362]",
};

export function subjectOf(
  course: Pick<Course, "title" | "slug"> & { short_code?: string | null },
): Subject {
  const text = `${course.short_code ?? ""} ${course.slug.replace(/-/g, " ")} ${course.title}`;
  return SUBJECTS.find((s) => s.test.test(text))?.subject ?? DEFAULT_SUBJECT;
}

/** "Crash course" when the title says so, otherwise a full-semester course. */
export function courseKind(course: Pick<Course, "title" | "slug">) {
  return /crash|revision|exam[- ]prep/i.test(`${course.title} ${course.slug}`)
    ? "Crash course"
    : "Full semester";
}
