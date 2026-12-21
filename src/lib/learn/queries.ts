import "server-only";

import { getAuthUser, getProfile } from "@/lib/auth/session";
import { getBunnyEmbedUrl } from "@/lib/bunny";
import { groupOutline, type CurriculumSection } from "@/lib/courses/queries";
import { createClient } from "@/lib/supabase/server";
import { STORAGE_BUCKETS, type Lesson } from "@/types";

/** Video embeds: long enough to watch a full lecture after opening the page. */
const VIDEO_TOKEN_SECONDS = 60 * 60;
/** PDFs: short-lived. The page makes a new URL on every visit. */
const PDF_URL_SECONDS = 10 * 60;

export type PlayerLesson = CurriculumSection["lessons"][number] & {
  sectionId: string;
  sectionTitle: string;
  /** May this viewer open the lesson? (enrolled, admin or free preview) */
  accessible: boolean;
  completed: boolean;
};

/**
 * Everything the player needs about a course for the signed-in viewer.
 * Uses the viewer's own client, so RLS decides what they can read: enrolled
 * students still see a course the admin has since unpublished.
 */
export async function getLearnCourse(courseSlug: string) {
  const user = await getAuthUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("id, slug, title, is_published")
    .eq("slug", courseSlug)
    .maybeSingle();
  if (!course) return null;

  const [outline, enrolled, profile, progress, enrollment] = await Promise.all([
    supabase.rpc("get_course_outline", { p_course_id: course.id }),
    supabase.rpc("is_enrolled", { p_course_id: course.id }),
    getProfile(),
    // Own rows only (admins may read everyone's).
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id),
    supabase
      .from("enrollments")
      .select("expires_at")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .maybeSingle(),
  ]);
  if (outline.error) {
    throw new Error(`Failed to load curriculum: ${outline.error.message}`);
  }

  const isEnrolled = Boolean(enrolled.data);
  const isAdmin = profile?.role === "admin";
  const done = new Set((progress.data ?? []).map((p) => p.lesson_id));
  const sections = groupOutline(outline.data ?? []);
  const lessons: PlayerLesson[] = sections.flatMap((s) =>
    s.lessons.map((l) => ({
      ...l,
      sectionId: s.id,
      sectionTitle: s.title,
      accessible:
        isEnrolled || isAdmin || (course.is_published && l.isFreePreview),
      completed: done.has(l.id),
    })),
  );
  const completedCount = lessons.filter((l) => l.completed).length;

  return {
    course,
    sections,
    lessons,
    profile,
    isEnrolled,
    isAdmin,
    accessUntil: isEnrolled ? (enrollment.data?.expires_at ?? null) : null,
    progress: {
      completed: completedCount,
      total: lessons.length,
      percent: lessons.length
        ? Math.round((completedCount / lessons.length) * 100)
        : 0,
    },
  };
}

export type LearnCourse = NonNullable<
  Awaited<ReturnType<typeof getLearnCourse>>
>;

/** Where "Continue" should go: the first lesson not completed, else the first. */
export function continueLesson(lessons: PlayerLesson[]) {
  const open = lessons.filter((l) => l.accessible);
  return open.find((l) => !l.completed) ?? open[0] ?? null;
}

/**
 * The lesson's full row (video id, file path, live link). RLS returns it only
 * to admins, enrolled students and for free previews, and we check it belongs
 * to the course in the URL.
 */
export async function getLessonContent(lessonId: string, courseId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select(
      "id, title, type, bunny_video_id, file_path, live_url, live_at, is_free_preview, sections!inner(course_id)",
    )
    .eq("id", lessonId)
    .eq("sections.course_id", courseId)
    .maybeSingle();
  return data;
}

export type LessonMedia =
  | { kind: "video"; embedUrl: string }
  | { kind: "pdf"; url: string; expiresInMinutes: number }
  | { kind: "live"; url: string | null; at: string | null }
  | { kind: "unavailable" };

/**
 * Signs the media for a lesson the caller has ALREADY checked the viewer may
 * open. Call at request time only (never inside "use cache").
 */
export async function signLessonMedia(
  lesson: Pick<
    Lesson,
    "type" | "bunny_video_id" | "file_path" | "live_url" | "live_at"
  >,
  { canSeeLiveLink }: { canSeeLiveLink: boolean },
): Promise<LessonMedia> {
  if (lesson.type === "video") {
    const embedUrl = lesson.bunny_video_id
      ? getBunnyEmbedUrl(lesson.bunny_video_id, VIDEO_TOKEN_SECONDS)
      : null;
    return embedUrl ? { kind: "video", embedUrl } : { kind: "unavailable" };
  }
  if (lesson.type === "pdf") {
    if (!lesson.file_path) return { kind: "unavailable" };
    const supabase = await createClient();
    const { data } = await supabase.storage
      .from(STORAGE_BUCKETS.lessonFiles)
      .createSignedUrl(lesson.file_path, PDF_URL_SECONDS);
    return data?.signedUrl
      ? {
          kind: "pdf",
          url: data.signedUrl,
          expiresInMinutes: PDF_URL_SECONDS / 60,
        }
      : { kind: "unavailable" };
  }
  return {
    kind: "live",
    url: canSeeLiveLink ? lesson.live_url : null,
    at: lesson.live_at,
  };
}

export type DashboardLearning = {
  /** Per course: completed / total lessons and percent. */
  courses: Record<string, { done: number; total: number; percent: number }>;
  lessonsCompleted: number;
  /** The next unfinished lesson of the course the student used most recently. */
  continueWith: {
    courseId: string;
    lessonId: string;
    title: string;
    type: "video" | "pdf" | "live";
    sectionTitle: string;
  } | null;
  /** The next upcoming live class across the student's courses. */
  nextLive: {
    courseId: string;
    lessonId: string;
    title: string;
    liveAt: string;
  } | null;
};

/**
 * Progress, "continue learning" and the next live class for the dashboard.
 * Uses the viewer's client: RLS returns lesson rows only for courses the
 * student is actively enrolled in.
 */
export async function getDashboardLearning(
  userId: string,
  courseIds: string[],
): Promise<DashboardLearning> {
  const empty: DashboardLearning = {
    courses: {},
    lessonsCompleted: 0,
    continueWith: null,
    nextLive: null,
  };
  if (courseIds.length === 0) return empty;
  const supabase = await createClient();
  const [lessons, progress] = await Promise.all([
    supabase
      .from("lessons")
      .select(
        "id, title, type, position, live_at, sections!inner(course_id, title, position)",
      )
      .in("sections.course_id", courseIds),
    supabase
      .from("lesson_progress")
      .select("lesson_id, completed_at")
      .eq("user_id", userId),
  ]);
  const rows = (lessons.data ?? []).toSorted(
    (a, b) =>
      a.sections.position - b.sections.position || a.position - b.position,
  );
  const doneAt = new Map(
    (progress.data ?? []).map((p) => [p.lesson_id, p.completed_at]),
  );

  const courses: DashboardLearning["courses"] = {};
  const lastActive: Record<string, string> = {};
  let lessonsCompleted = 0;
  for (const l of rows) {
    const id = l.sections.course_id;
    const c = (courses[id] ??= { done: 0, total: 0, percent: 0 });
    c.total++;
    const at = doneAt.get(l.id);
    if (at) {
      c.done++;
      lessonsCompleted++;
      if (!lastActive[id] || at > lastActive[id]) lastActive[id] = at;
    }
  }
  for (const c of Object.values(courses)) {
    c.percent = c.total ? Math.round((c.done / c.total) * 100) : 0;
  }

  // Most recently active course with lessons left; otherwise the first course
  // (in the dashboard's order) that still has lessons left.
  const candidates = courseIds
    .filter((id) => courses[id] && courses[id].done < courses[id].total)
    .toSorted((a, b) =>
      (lastActive[b] ?? "").localeCompare(lastActive[a] ?? ""),
    );
  const courseId = candidates[0];
  const next = courseId
    ? rows.find((l) => l.sections.course_id === courseId && !doneAt.has(l.id))
    : undefined;

  const now = Date.now();
  const live = rows
    .filter(
      (l) =>
        l.type === "live" &&
        l.live_at &&
        // Still show a class that started up to 2 hours ago.
        Date.parse(l.live_at) > now - 2 * 60 * 60 * 1000,
    )
    .toSorted((a, b) => (a.live_at ?? "").localeCompare(b.live_at ?? ""))[0];

  return {
    courses,
    lessonsCompleted,
    continueWith:
      next && courseId
        ? {
            courseId,
            lessonId: next.id,
            title: next.title,
            type: next.type,
            sectionTitle: next.sections.title,
          }
        : null,
    nextLive:
      live && live.live_at
        ? {
            courseId: live.sections.course_id,
            lessonId: live.id,
            title: live.title,
            liveAt: live.live_at,
          }
        : null,
  };
}
