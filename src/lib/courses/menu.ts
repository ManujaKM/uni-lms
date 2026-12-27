import type { Course } from "@/types";

import { semesterLabel, yearLabel } from "./format";

export type MenuCourse = {
  href: string;
  code: string | null;
  title: string;
  university: string;
};

export type MenuGroup = {
  key: string;
  label: string;
  /** /courses filtered to this year and semester. */
  href: string;
  total: number;
  items: MenuCourse[];
};

/** Published courses grouped by year · semester for the header "Courses" menu. */
export function courseMenuGroups(courses: Course[], perGroup = 6): MenuGroup[] {
  const groups = new Map<string, MenuGroup>();
  for (const c of courses) {
    const key = `${c.year}-${c.semester}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        key,
        label: `${yearLabel(c.year)} · ${semesterLabel(c.semester)}`,
        href: `/courses?year=${c.year}&semester=${c.semester}`,
        total: 0,
        items: [],
      };
      groups.set(key, g);
    }
    g.total += 1;
    if (g.items.length < perGroup) {
      g.items.push({
        href: `/courses/${c.slug}`,
        code: c.code,
        title: c.title,
        university: c.university,
      });
    }
  }
  return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key));
}
