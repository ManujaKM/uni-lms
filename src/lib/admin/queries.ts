import "server-only";

import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { Course, Lesson, Section } from "@/types";

/**
 * Admin reads. Each one calls requireAdmin() itself (not only the layout), and
 * runs with the admin's own session so RLS is still enforced.
 */

export async function getAdminStats() {
  await requireAdmin();
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const [students, enrollments, payments, courses] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "student"),
    supabase
      .from("enrollments")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`),
    supabase
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("courses").select("is_published"),
  ]);

  const firstError = [students, enrollments, payments, courses].find(
    (r) => r.error,
  )?.error;
  if (firstError)
    throw new Error(`Failed to load stats: ${firstError.message}`);

  return {
    students: students.count ?? 0,
    activeEnrollments: enrollments.count ?? 0,
    pendingPayments: payments.count ?? 0,
    publishedCourses: courses.data?.filter((c) => c.is_published).length ?? 0,
    draftCourses: courses.data?.filter((c) => !c.is_published).length ?? 0,
  };
}

export type AdminCourseRow = Course & {
  lessonCount: number;
  enrollmentCount: number;
};

export async function getAdminCourses(): Promise<AdminCourseRow[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("*, sections(lessons(count)), enrollments(count)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load courses: ${error.message}`);

  return data.map(({ sections, enrollments, ...course }) => ({
    ...course,
    lessonCount: sections.reduce(
      (sum, s) => sum + (s.lessons[0]?.count ?? 0),
      0,
    ),
    enrollmentCount: enrollments[0]?.count ?? 0,
  }));
}

export type AdminSection = Section & { lessons: Lesson[] };

export async function getAdminCourse(courseId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: course, error } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .maybeSingle();
  if (error) throw new Error(`Failed to load course: ${error.message}`);
  if (!course) return null;

  const { data: sections, error: sectionsError } = await supabase
    .from("sections")
    .select("*, lessons(*)")
    .eq("course_id", courseId)
    .order("position")
    .order("position", { referencedTable: "lessons" });
  if (sectionsError)
    throw new Error(`Failed to load sections: ${sectionsError.message}`);

  return { course, sections: sections as AdminSection[] };
}

export async function getAdminLesson(lessonId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lessons")
    .select("*, sections!inner(course_id)")
    .eq("id", lessonId)
    .maybeSingle();
  if (error) throw new Error(`Failed to load lesson: ${error.message}`);
  return data;
}
