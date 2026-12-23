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
  priceLkr: number;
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
  /** "Year 1 · Semester 1" or "Other / legacy". */
  label: string;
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

export type GroupedCourses = {
  universities: UniversityGroup[];
  /** Admin: old courses without a module code, kept apart. */
  legacy: TermGroup | null;
};

export const LEGACY_KEY = "legacy";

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

/** Old sample courses created before module codes existed. */
export function isLegacy(item: Pick<DashboardItem, "code">) {
  return !item.code;
}

/** A draft the "Publish all ready" button may publish (checked again on the server). */
export function isReadyToPublish(item: DashboardItem) {
  return (
    !item.isPublished &&
    item.priceLkr > 0 &&
    item.lessons > 0 &&
    Boolean(item.code)
  );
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

function emptyGroup(
  key: string,
  label: string,
  item: Pick<DashboardItem, "university" | "year" | "semester">,
): TermGroup {
  return {
    key,
    label,
    university: item.university,
    year: item.year,
    semester: item.semester,
    core: [],
    other: [],
    count: 0,
    credits: 0,
  };
}

function addTo(group: TermGroup, item: DashboardItem) {
  (isOtherSubject(item.code) ? group.other : group.core).push(item);
  group.count++;
  group.credits += item.credits ?? 0;
}

function sorted(group: TermGroup): TermGroup {
  return {
    ...group,
    core: group.core.toSorted(compareCourses),
    other: group.other.toSorted(compareCourses),
  };
}

/**
 * Groups by university, then year · semester. Counts and credits only cover
 * the courses inside each group. With `separateLegacy`, courses without a
 * module code go to one "Other / legacy" group instead of their semester.
 */
export function groupCourses(
  items: DashboardItem[],
  { separateLegacy = false }: { separateLegacy?: boolean } = {},
): GroupedCourses {
  const byUniversity = new Map<string, Map<string, TermGroup>>();
  let legacy: TermGroup | null = null;
  for (const item of items) {
    if (separateLegacy && isLegacy(item)) {
      legacy ??= emptyGroup(LEGACY_KEY, "Other / legacy", item);
      addTo(legacy, item);
      continue;
    }
    const terms = byUniversity.get(item.university) ?? new Map();
    byUniversity.set(item.university, terms);
    const key = groupKey(item);
    const group: TermGroup =
      terms.get(key) ??
      emptyGroup(key, termLabel(item.year, item.semester), item);
    terms.set(key, group);
    addTo(group, item);
  }
  return {
    universities: [...byUniversity.entries()]
      .toSorted(([a], [b]) => compareUniversities(a, b))
      .map(([university, terms]) => ({
        university,
        terms: [...terms.values()]
          .toSorted((a, b) => a.year - b.year || a.semester - b.semester)
          .map(sorted),
      })),
    legacy: legacy ? sorted(legacy) : null,
  };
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

function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

/**
 * Admin: "7 core · 2 other · 18 credits". Student: "3 courses · 9 credits".
 * Parts that are zero are left out.
 */
export function groupSummary(group: TermGroup, mode: "admin" | "student") {
  const parts =
    mode === "admin"
      ? [
          group.core.length ? `${group.core.length} core` : null,
          group.other.length ? `${group.other.length} other` : null,
        ]
      : [plural(group.count, "course")];
  if (group.credits > 0) parts.push(plural(group.credits, "credit"));
  return parts.filter(Boolean).join(" · ");
}

export function termLabel(year: number, semester: number) {
  return `Year ${year} · Semester ${semester}`;
}

/** "Y1 S2", for the filter pills. */
export function termShortLabel(year: number, semester: number) {
  return `Y${year} S${semester}`;
}
