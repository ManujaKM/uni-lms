import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { createPublicClient } from "@/lib/supabase/public";
import type { Course, CourseOutlineRow, CourseStats, Lesson } from "@/types";

/**
 * Public catalogue queries. Cached with "use cache" and tagged "courses", so
 * pages are served from cache. When the admin editor changes a course, call
 * updateTag("courses") (or revalidateTag) to refresh them.
 */
export const COURSES_TAG = "courses";

/** Columns shown publicly for a course (everything on courses is public). */
const COURSE_COLUMNS =
  "id, title, slug, short_code, code, credits, symbol, tint, is_featured, description, university, year, semester, price_lkr, thumbnail_url, is_published, created_at";

export type CourseFilters = {
  university?: string;
  year?: number;
  semester?: number;
};

export async function getPublishedCourses(
  filters: CourseFilters = {},
): Promise<Course[]> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  let query = createPublicClient()
    .from("courses")
    .select(COURSE_COLUMNS)
    .eq("is_published", true)
    .order("year")
    .order("semester")
    .order("code", { nullsFirst: false })
    .order("title");

  if (filters.university) query = query.eq("university", filters.university);
  if (filters.year) query = query.eq("year", filters.year);
  if (filters.semester) query = query.eq("semester", filters.semester);

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load courses: ${error.message}`);
  return data;
}

/**
 * Home page "Featured courses": published courses marked is_featured. Until any
 * featured course is published, the newest published courses are shown so the
 * section is never empty.
 */
export async function getFeaturedCourses(limit = 6): Promise<Course[]> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  const supabase = createPublicClient();
  const featured = await supabase
    .from("courses")
    .select(COURSE_COLUMNS)
    .eq("is_published", true)
    .eq("is_featured", true)
    .order("year")
    .order("semester")
    .order("code", { nullsFirst: false })
    .order("title")
    .limit(limit);
  if (featured.error)
    throw new Error(
      `Failed to load featured courses: ${featured.error.message}`,
    );
  if (featured.data.length > 0) return featured.data;

  const latest = await supabase
    .from("courses")
    .select(COURSE_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(3);
  if (latest.error)
    throw new Error(`Failed to load featured courses: ${latest.error.message}`);
  return latest.data;
}

/** Lesson / live class / free preview counts per course, for course cards. */
export async function getCourseStats(
  courseIds: string[],
): Promise<Record<string, CourseStats>> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  const supabase = createPublicClient();
  const entries = await Promise.all(
    courseIds.map(async (id) => {
      const { data } = await supabase.rpc("get_course_outline", {
        p_course_id: id,
      });
      const lessons = (data ?? []).filter((r) => r.lesson_id);
      const stats: CourseStats = {
        lessons: lessons.length,
        live: lessons.filter((r) => r.lesson_type === "live").length,
        freePreviews: lessons.filter((r) => r.is_free_preview).length,
      };
      return [id, stats] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export async function getPublishedSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("courses")
    .select("slug")
    .eq("is_published", true);
  if (error) throw new Error(`Failed to load course slugs: ${error.message}`);
  return data.map((c) => c.slug);
}

export type CurriculumSection = {
  id: string;
  title: string;
  lessons: {
    id: string;
    title: string;
    type: Lesson["type"];
    liveAt: string | null;
    isFreePreview: boolean;
  }[];
};

export type CourseDetail = {
  course: Course;
  sections: CurriculumSection[];
  lessonCount: number;
  previewCount: number;
};

/** A published course plus its curriculum (titles only, no secret columns). */
export async function getCourseBySlug(
  slug: string,
): Promise<CourseDetail | null> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  const supabase = createPublicClient();
  const { data: course, error } = await supabase
    .from("courses")
    .select(COURSE_COLUMNS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`Failed to load course: ${error.message}`);
  if (!course) return null;

  const { data: outline, error: outlineError } = await supabase.rpc(
    "get_course_outline",
    { p_course_id: course.id },
  );
  if (outlineError)
    throw new Error(`Failed to load curriculum: ${outlineError.message}`);

  const sections = groupOutline(outline ?? []);
  const lessons = sections.flatMap((s) => s.lessons);
  return {
    course,
    sections,
    lessonCount: lessons.length,
    previewCount: lessons.filter((l) => l.isFreePreview).length,
  };
}

export function groupOutline(rows: CourseOutlineRow[]): CurriculumSection[] {
  const sections = new Map<string, CurriculumSection>();
  for (const row of rows) {
    let section = sections.get(row.section_id);
    if (!section) {
      section = { id: row.section_id, title: row.section_title, lessons: [] };
      sections.set(row.section_id, section);
    }
    if (row.lesson_id && row.lesson_title && row.lesson_type) {
      section.lessons.push({
        id: row.lesson_id,
        title: row.lesson_title,
        type: row.lesson_type,
        liveAt: row.live_at,
        isFreePreview: Boolean(row.is_free_preview),
      });
    }
  }
  return [...sections.values()];
}

/**
 * A free-preview lesson including its media fields. Not cached: the caller
 * signs short-lived URLs for it. RLS (as anon) only returns lessons that are
 * marked is_free_preview on a published course, so paid lessons return null.
 */
export async function getFreePreviewLesson(lessonId: string, courseId: string) {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("lessons")
    .select(
      "id, title, type, bunny_video_id, file_path, is_free_preview, sections!inner(course_id)",
    )
    .eq("id", lessonId)
    .eq("is_free_preview", true)
    .eq("sections.course_id", courseId)
    .maybeSingle();
  if (error) return null;
  return data;
}

/**
 * The home page sample lesson (setting home_sample.lesson_id): its title and
 * course, without media fields. Read as anon, so RLS returns it only while it
 * is a free preview; it must also be a video on a published course. Media are
 * signed per request with getFreePreview().
 */
export async function getHomeSampleLesson(lessonId: string) {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("lessons")
    .select(
      "id, title, type, is_free_preview, sections!inner(course_id, courses!inner(id, title, code, slug, university, is_published))",
    )
    .eq("id", lessonId)
    .eq("is_free_preview", true)
    .maybeSingle();
  if (error || !data) return null;
  const course = data.sections.courses;
  if (data.type !== "video" || !course.is_published) return null;
  return {
    lessonId: data.id,
    lessonTitle: data.title,
    course: {
      id: course.id,
      title: course.title,
      code: course.code,
      slug: course.slug,
      university: course.university,
    },
  };
}

/** Next live classes (public parts only, via get_upcoming_live_classes). */
export async function getUpcomingLiveClasses(limit = 3) {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("minutes");

  const { data, error } = await createPublicClient().rpc(
    "get_upcoming_live_classes",
    { p_limit: limit },
  );
  if (error || !data) return [];
  const now = Date.now();
  return data.filter((c) => Date.parse(c.live_at) > now);
}
