/**
 * Course text search, shared by /courses (server) and the home page module
 * search (browser). Every word must appear in the course's title, module code,
 * short code or description; a code typed with a space ("scs 1302") still matches.
 */
export type SearchableCourse = {
  title: string;
  code?: string | null;
  short_code?: string | null;
  description?: string | null;
};

export function queryWords(q: string) {
  return q
    .toLowerCase()
    .replace(/\b([a-z]{2,5})\s+(\d{3,5})\b/g, "$1$2")
    .split(/\s+/)
    .filter(Boolean);
}

export function courseMatches(course: SearchableCourse, q: string) {
  const words = queryWords(q);
  const text =
    `${course.title} ${course.code ?? ""} ${course.short_code ?? ""} ${course.description ?? ""}`.toLowerCase();
  return words.every((w) => text.includes(w));
}
