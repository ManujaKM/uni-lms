import "server-only";

import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const COLUMNS =
  "id, course_id, title, message, created_at, course:courses(title, slug)";

/** Announcements are "new" for a week. */
const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;
export function isNewAnnouncement(createdAt: string) {
  return Date.now() - Date.parse(createdAt) < NEW_FOR_MS;
}

/**
 * Latest announcements for a student: global ones plus those for the courses
 * they are enrolled in. RLS already limits course announcements to enrolled
 * students; the explicit filter keeps an admin's own dashboard to their courses.
 */
export async function getMyAnnouncements(courseIds: string[], limit = 5) {
  const supabase = await createClient();
  const ids = courseIds.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  let query = supabase
    .from("announcements")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(limit);
  query = ids.length
    ? query.or(`course_id.is.null,course_id.in.(${ids.join(",")})`)
    : query.is("course_id", null);
  const { data } = await query;
  return data ?? [];
}

export type AnnouncementItem = Awaited<
  ReturnType<typeof getMyAnnouncements>
>[number];

/** Course announcements, only when the viewer is actively enrolled. */
export async function getCourseAnnouncementsForStudent(courseId: string) {
  const supabase = await createClient();
  const { data: enrolled } = await supabase.rpc("is_enrolled", {
    p_course_id: courseId,
  });
  if (!enrolled) return null;
  const { data } = await supabase
    .from("announcements")
    .select(COLUMNS)
    .eq("course_id", courseId)
    .order("created_at", { ascending: false })
    .limit(5);
  return data ?? [];
}

export async function getAdminAnnouncements() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Could not load announcements: ${error.message}`);
  return data;
}

export async function getAdminAnnouncement(id: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return data;
}

/** Courses for the audience picker. */
export async function getAnnouncementCourses() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, title, university, is_published")
    .order("title");
  return data ?? [];
}
