/**
 * Dashboard course list: grouping (university → year · semester), ordering
 * and search. Pure functions shared by the server page and the client list.
 */

import { UNIVERSITIES } from "@/lib/auth/constants";

export type DashboardItem = {
  courseId: string;
  title: string;
  slug: string;
  code: string | null;
  credits: number | null;
  /** Card artwork, already resolved by courseArt(). */
  symbol: string;
  tint: string;
  university: string;
  year: number;
  semester: number;
  isPublished: boolean;
  /** Student: when access ends. Admin: null. */
  expiresAt: string | null;
  /** Whole days until access ends (worked out on the server), or null. */
  daysLeft: number | null;
  lessons: number;
  done: number;
  percent: number;
  /** Admin only: students with access right now. */
  students: number | null;
};

export type TermGroup = {
  key: string;
  university: string;
  year: number;
  semester: number;
  /** Core modules (SCS…), by code. */
  core: DashboardItem[];
  /** Non-core subjects (ENH…), listed last under "Other subjects". */
  other: DashboardItem[];
  count: number;
  credits: number;
};

export type UniversityGroup = { university: string; terms: TermGroup[] };

export function termKey(year: number, semester: number) {
  return `${year}-${semester}`;
}

export function groupKey(
  c: Pick<DashboardItem, "university" | "year" | "semester">,
) {
  return `${c.university}|${termKey(c.year, c.semester)}`;
}

/** ENH modules (English, labs) are not part of the core degree subjects. */
export function isOtherSubject(code: string | null) {
  return /^ENH/i.test(code ?? "");
}

/** By module code (SCS1301 < SCS1302 < SCS1310), then title; codeless last. */
export function compareCourses(a: DashboardItem, b: DashboardItem) {
  if (a.code && b.code) {
    const byCode = a.code.localeCompare(b.code, "en", { numeric: true });
    if (byCode !== 0) return byCode;
  } else if (a.code || b.code) {
    return a.code ? -1 : 1;
  }
  return a.title.localeCompare(b.title, "en");
}

function universityRank(u: string) {
  const i = (UNIVERSITIES as readonly string[]).indexOf(u);
  return i === -1 ? UNIVERSITIES.length : i;
}

export function compareUniversities(a: string, b: string) {
  return universityRank(a) - universityRank(b) || a.localeCompare(b, "en");
}

export function groupCourses(items: DashboardItem[]): UniversityGroup[] {
  const byUniversity = new Map<string, Map<string, TermGroup>>();
  for (const item of items) {
    const terms = byUniversity.get(item.university) ?? new Map();
    byUniversity.set(item.university, terms);
    const key = groupKey(item);
    const group: TermGroup = terms.get(key) ?? {
      key,
      university: item.university,
      year: item.year,
      semester: item.semester,
      core: [],
      other: [],
      count: 0,
      credits: 0,
    };
    terms.set(key, group);
    (isOtherSubject(item.code) ? group.other : group.core).push(item);
    group.count++;
    group.credits += item.credits ?? 0;
  }
  return [...byUniversity.entries()]
    .toSorted(([a], [b]) => compareUniversities(a, b))
    .map(([university, terms]) => ({
      university,
      terms: [...terms.values()]
        .toSorted((a, b) => a.year - b.year || a.semester - b.semester)
        .map((t) => ({
          ...t,
          core: t.core.toSorted(compareCourses),
          other: t.other.toSorted(compareCourses),
        })),
    }));
}

/**
 * Matches the module code or title: "SCS1308", "scs 1308" or "algorithms".
 * Every word must match.
 */
export function matchesSearch(
  item: Pick<DashboardItem, "code" | "title">,
  query: string,
) {
  const words = query
    .toLowerCase()
    .replace(/\b([a-z]{2,5})\s+(\d{3,5})\b/g, "$1$2")
    .split(/\s+/)
    .filter(Boolean);
  const text = `${item.code ?? ""} ${item.title}`.toLowerCase();
  return words.every((w) => text.includes(w));
}

/** "7 courses · 15 credits" (credits left out when unknown). */
export function groupSummary(count: number, credits: number) {
  const courses = `${count} ${count === 1 ? "course" : "courses"}`;
  return credits > 0
    ? `${courses} · ${credits} ${credits === 1 ? "credit" : "credits"}`
    : courses;
}

export function termLabel(year: number, semester: number) {
  return `Year ${year} · Semester ${semester}`;
}

/** "Y1 S2", for the filter pills. */
export function termShortLabel(year: number, semester: number) {
  return `Y${year} S${semester}`;
}
