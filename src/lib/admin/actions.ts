"use server";

import { randomUUID } from "node:crypto";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  courseSchema,
  idSchema,
  lessonSchema,
  priceSchema,
  sectionTitleSchema,
  slugify,
  uploadRequestSchema,
} from "@/lib/admin/validation";
import { requireAdmin } from "@/lib/auth/session";
import { COURSES_TAG } from "@/lib/courses/queries";
import { createClient } from "@/lib/supabase/server";
import { STORAGE_BUCKETS } from "@/types";

/*
 * Every exported function here is a public endpoint: each one starts with
 * requireAdmin() and validates its input with zod. RLS (admin-only write
 * policies) is a second layer underneath.
 */

export type AdminFormState = {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

const GENERIC_ERROR = "Something went wrong. Please try again.";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
}

function logError(context: string, error: unknown) {
  console.error(`[admin] ${context}:`, error);
}

/** Refresh every cached public page that shows course data. */
function refreshCatalogue() {
  updateTag(COURSES_TAG);
}

async function removeFiles(paths: (string | null | undefined)[]) {
  const files = paths.filter((p): p is string => Boolean(p));
  if (files.length === 0) return;
  const supabase = await createClient();
  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.lessonFiles)
    .remove(files);
  if (error) logError("remove files", error); // orphaned files are harmless
}

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

export async function saveCourse(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const values = Object.fromEntries(
    [
      "title",
      "slug",
      "shortCode",
      "code",
      "credits",
      "symbol",
      "tint",
      "description",
      "university",
      "year",
      "semester",
      "priceLkr",
    ].map((k) => [k, str(formData, k)]),
  );
  const parsed = courseSchema.safeParse({
    ...values,
    slug: values.slug || slugify(values.title),
    isPublished: str(formData, "isPublished"),
    isFeatured: str(formData, "isFeatured"),
  });
  if (!parsed.success)
    return { fieldErrors: fieldErrors(parsed.error), values };

  const idRaw = str(formData, "courseId");
  const courseId = idRaw ? idSchema.safeParse(idRaw) : null;
  if (courseId && !courseId.success)
    return { error: "Invalid course.", values };

  const c = parsed.data;
  const row = {
    title: c.title,
    slug: c.slug,
    short_code: c.shortCode,
    code: c.code,
    credits: c.credits,
    symbol: c.symbol,
    tint: c.tint,
    is_featured: c.isFeatured,
    description: c.description,
    university: c.university,
    year: c.year,
    semester: c.semester,
    price_lkr: c.priceLkr,
    is_published: c.isPublished,
  };

  const supabase = await createClient();
  const result = courseId
    ? await supabase
        .from("courses")
        .update(row)
        .eq("id", courseId.data)
        .select("id")
        .single()
    : await supabase.from("courses").insert(row).select("id").single();

  if (result.error) {
    if (result.error.code === "23505") {
      if (result.error.message.includes("university_code")) {
        return {
          fieldErrors: {
            code: [`${c.university} already has a course with this code.`],
          },
          values,
        };
      }
      return result.error.message.includes("short_code")
        ? {
            fieldErrors: {
              shortCode: ["This code is already used by another course."],
            },
            values,
          }
        : {
            fieldErrors: {
              slug: ["This slug is already used by another course."],
            },
            values,
          };
    }
    logError("save course", result.error);
    return { error: GENERIC_ERROR, values };
  }

  refreshCatalogue();
  if (!courseId) redirect(`/admin/courses/${result.data.id}?created=1`);
  return { message: "Course saved." };
}

export async function setCoursePublished(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(str(formData, "courseId"));
  if (!id.success) return { error: "Invalid course." };
  const publish = str(formData, "publish") === "true";

  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .update({ is_published: publish })
    .eq("id", id.data);
  if (error) {
    logError("publish course", error);
    return { error: GENERIC_ERROR };
  }
  refreshCatalogue();
  return { message: publish ? "Published." : "Unpublished." };
}

/** Most courses one "Publish all ready" click may touch. */
const MAX_BULK_PUBLISH = 50;

/**
 * Dashboard "Publish all ready": publishes the given draft courses that are
 * ready, checked here on the server: a module code, a price above 0 and at
 * least one lesson. Anything else is left as a draft.
 */
export async function publishReadyCourses(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const ids = formData
    .getAll("courseId")
    .slice(0, MAX_BULK_PUBLISH)
    .map((v) => idSchema.safeParse(v));
  if (ids.length === 0 || ids.some((r) => !r.success)) {
    return { error: "Invalid course list." };
  }
  const courseIds = ids.flatMap((r) => (r.success ? [r.data] : []));

  const supabase = await createClient();
  const [{ data: drafts, error: e1 }, { data: lessons, error: e2 }] =
    await Promise.all([
      supabase
        .from("courses")
        .select("id")
        .in("id", courseIds)
        .eq("is_published", false)
        .gt("price_lkr", 0)
        .not("code", "is", null),
      supabase
        .from("lessons")
        .select("id, sections!inner(course_id)")
        .in("sections.course_id", courseIds),
    ]);
  if (e1 || e2) {
    logError("publish ready: read", e1 ?? e2);
    return { error: GENERIC_ERROR };
  }
  const withLessons = new Set((lessons ?? []).map((l) => l.sections.course_id));
  const ready = (drafts ?? [])
    .map((c) => c.id)
    .filter((id) => withLessons.has(id));
  if (ready.length === 0) {
    return {
      error:
        "Nothing is ready yet. A course needs a price and at least one lesson.",
    };
  }

  const { error } = await supabase
    .from("courses")
    .update({ is_published: true })
    .in("id", ready);
  if (error) {
    logError("publish ready", error);
    return { error: GENERIC_ERROR };
  }
  refreshCatalogue();
  refresh();
  return {
    message: `Published ${ready.length} ${ready.length === 1 ? "course" : "courses"}.`,
  };
}

/** Inline price edit from the course list. */
export async function setCoursePrice(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(str(formData, "courseId"));
  if (!id.success) return { error: "Invalid course." };
  const price = priceSchema.safeParse(str(formData, "priceLkr"));
  if (!price.success) {
    return {
      error: price.error.issues[0]?.message ?? "Enter a valid price.",
      values: { priceLkr: str(formData, "priceLkr") },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .update({ price_lkr: price.data })
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    if (error) logError("set price", error);
    return { error: GENERIC_ERROR, values: { priceLkr: String(price.data) } };
  }
  refreshCatalogue();
  return { message: "Saved", values: { priceLkr: String(price.data) } };
}

export async function deleteCourse(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(str(formData, "courseId"));
  if (!id.success) return { error: "Invalid course." };

  const supabase = await createClient();
  const [enrollments, payments] = await Promise.all([
    supabase
      .from("enrollments")
      .select("id", { count: "exact", head: true })
      .eq("course_id", id.data),
    supabase
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("course_id", id.data),
  ]);
  if ((enrollments.count ?? 0) > 0 || (payments.count ?? 0) > 0) {
    return {
      error:
        "This course has students or payments, so it can't be deleted. Unpublish it instead to hide it.",
    };
  }

  const { data: lessons } = await supabase
    .from("lessons")
    .select("file_path, sections!inner(course_id)")
    .eq("sections.course_id", id.data)
    .not("file_path", "is", null);

  const { error } = await supabase.from("courses").delete().eq("id", id.data);
  if (error) {
    logError("delete course", error);
    return { error: GENERIC_ERROR };
  }
  await removeFiles((lessons ?? []).map((l) => l.file_path));
  refreshCatalogue();
  redirect("/admin/courses?deleted=1");
}

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

export async function addSection(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const courseId = idSchema.safeParse(str(formData, "courseId"));
  const title = sectionTitleSchema.safeParse(str(formData, "title"));
  if (!courseId.success) return { error: "Invalid course." };
  if (!title.success) {
    return {
      fieldErrors: { title: title.error.issues.map((i) => i.message) },
      values: { title: str(formData, "title") },
    };
  }

  const supabase = await createClient();
  const { data: last } = await supabase
    .from("sections")
    .select("position")
    .eq("course_id", courseId.data)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("sections").insert({
    course_id: courseId.data,
    title: title.data,
    position: (last?.position ?? 0) + 1,
  });
  if (error) {
    logError("add section", error);
    return { error: GENERIC_ERROR };
  }
  refreshCatalogue();
  return { message: "Section added." };
}

export async function renameSection(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(str(formData, "sectionId"));
  const title = sectionTitleSchema.safeParse(str(formData, "title"));
  if (!id.success) return { error: "Invalid section." };
  if (!title.success) return { error: title.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase
    .from("sections")
    .update({ title: title.data })
    .eq("id", id.data);
  if (error) {
    logError("rename section", error);
    return { error: GENERIC_ERROR };
  }
  refreshCatalogue();
  return { message: "Saved." };
}

export async function deleteSection(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(str(formData, "sectionId"));
  if (!id.success) return { error: "Invalid section." };

  const supabase = await createClient();
  const { data: lessons } = await supabase
    .from("lessons")
    .select("file_path")
    .eq("section_id", id.data)
    .not("file_path", "is", null);

  const { error } = await supabase.from("sections").delete().eq("id", id.data);
  if (error) {
    logError("delete section", error);
    return { error: GENERIC_ERROR };
  }
  await removeFiles((lessons ?? []).map((l) => l.file_path));
  refreshCatalogue();
  return { message: "Section deleted." };
}

/** Move a section or lesson one place up/down among its siblings. */
function moved<T extends { id: string }>(
  items: T[],
  id: string,
  direction: string,
) {
  const ids = items.map((i) => i.id);
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from === -1 || to < 0 || to >= ids.length) return null;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  return ids;
}

const moveSchema = z.object({
  id: idSchema,
  direction: z.enum(["up", "down"]),
});

export async function moveSection(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = moveSchema.safeParse({
    id: str(formData, "id"),
    direction: str(formData, "direction"),
  });
  if (!parsed.success) return { error: "Invalid request." };

  const supabase = await createClient();
  const { data: section } = await supabase
    .from("sections")
    .select("course_id")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (!section) return { error: "Section not found." };

  const { data: siblings } = await supabase
    .from("sections")
    .select("id")
    .eq("course_id", section.course_id)
    .order("position")
    .order("id");
  const order = moved(siblings ?? [], parsed.data.id, parsed.data.direction);
  if (!order) return {};

  const { error } = await supabase.rpc("reorder_sections", {
    p_course_id: section.course_id,
    p_section_ids: order,
  });
  if (error) {
    logError("move section", error);
    return { error: GENERIC_ERROR };
  }
  refreshCatalogue();
  return {};
}

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

export async function moveLesson(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = moveSchema.safeParse({
    id: str(formData, "id"),
    direction: str(formData, "direction"),
  });
  if (!parsed.success) return { error: "Invalid request." };

  const supabase = await createClient();
  const { data: lesson } = await supabase
    .from("lessons")
    .select("section_id")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (!lesson) return { error: "Lesson not found." };

  const { data: siblings } = await supabase
    .from("lessons")
    .select("id")
    .eq("section_id", lesson.section_id)
    .order("position")
    .order("id");
  const order = moved(siblings ?? [], parsed.data.id, parsed.data.direction);
  if (!order) return {};

  const { error } = await supabase.rpc("reorder_lessons", {
    p_section_id: lesson.section_id,
    p_lesson_ids: order,
  });
  if (error) {
    logError("move lesson", error);
    return { error: GENERIC_ERROR };
  }
  refreshCatalogue();
  return {};
}

export async function deleteLesson(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const id = idSchema.safeParse(str(formData, "lessonId"));
  if (!id.success) return { error: "Invalid lesson." };

  const supabase = await createClient();
  const { data: lesson, error } = await supabase
    .from("lessons")
    .delete()
    .eq("id", id.data)
    .select("file_path")
    .maybeSingle();
  if (error) {
    logError("delete lesson", error);
    return { error: GENERIC_ERROR };
  }
  await removeFiles([lesson?.file_path]);
  refreshCatalogue();
  return { message: "Lesson deleted." };
}

/**
 * Step 1 of a PDF upload: the browser asks for a one-time signed upload URL,
 * then uploads the file straight to Supabase Storage (no size limit from our
 * server). Step 2 is saveLesson() with the returned path.
 */
export async function createLessonUpload(input: {
  courseId: string;
  fileName: string;
  fileSize: number;
  contentType: string;
}): Promise<{ path: string; token: string } | { error: string }> {
  await requireAdmin();
  const parsed = uploadRequestSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid file." };

  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("id")
    .eq("id", parsed.data.courseId)
    .maybeSingle();
  if (!course) return { error: "Course not found." };

  const base = slugify(parsed.data.fileName.replace(/\.pdf$/i, "")) || "notes";
  const path = `${course.id}/${randomUUID().slice(0, 8)}-${base}.pdf`;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKETS.lessonFiles)
    .createSignedUploadUrl(path);
  if (error || !data) {
    logError("create upload url", error);
    return { error: "Could not start the upload. Please try again." };
  }
  return { path: data.path, token: data.token };
}

export async function saveLesson(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();

  const values = Object.fromEntries(
    [
      "title",
      "type",
      "sectionId",
      "bunnyVideoId",
      "filePath",
      "liveUrl",
      "liveAt",
    ].map((k) => [k, str(formData, k)]),
  );
  const courseId = idSchema.safeParse(str(formData, "courseId"));
  if (!courseId.success) return { error: "Invalid course.", values };

  const parsed = lessonSchema.safeParse({
    ...values,
    isFreePreview: str(formData, "isFreePreview"),
  });
  if (!parsed.success)
    return { fieldErrors: fieldErrors(parsed.error), values };
  const lesson = parsed.data;

  const supabase = await createClient();

  // The section must belong to this course.
  const { data: section } = await supabase
    .from("sections")
    .select("id")
    .eq("id", lesson.sectionId)
    .eq("course_id", courseId.data)
    .maybeSingle();
  if (!section)
    return {
      fieldErrors: { sectionId: ["Choose a section of this course."] },
      values,
    };

  // A PDF must be in this course's folder and actually uploaded.
  if (lesson.type === "pdf") {
    const [folder, fileName] = lesson.filePath.split("/");
    if (folder !== courseId.data)
      return { fieldErrors: { filePath: ["Upload the PDF again."] }, values };
    const { data: files } = await supabase.storage
      .from(STORAGE_BUCKETS.lessonFiles)
      .list(folder, { search: fileName, limit: 1 });
    if (!files?.some((f) => f.name === fileName)) {
      return {
        fieldErrors: {
          filePath: ["The upload didn't finish. Please upload the PDF again."],
        },
        values,
      };
    }
  }

  const row = {
    title: lesson.title,
    type: lesson.type,
    section_id: lesson.sectionId,
    bunny_video_id: lesson.type === "video" ? lesson.bunnyVideoId : null,
    file_path: lesson.type === "pdf" ? lesson.filePath : null,
    live_url: lesson.type === "live" ? lesson.liveUrl : null,
    live_at: lesson.type === "live" ? lesson.liveAt : null,
    // Live classes are never public previews (the link would leak).
    is_free_preview: lesson.type === "live" ? false : lesson.isFreePreview,
  };

  const lessonIdRaw = str(formData, "lessonId");
  if (lessonIdRaw) {
    const lessonId = idSchema.safeParse(lessonIdRaw);
    if (!lessonId.success) return { error: "Invalid lesson.", values };

    const { data: existing } = await supabase
      .from("lessons")
      .select("section_id, file_path, position")
      .eq("id", lessonId.data)
      .maybeSingle();
    if (!existing) return { error: "Lesson not found.", values };

    const position =
      existing.section_id === row.section_id
        ? existing.position
        : await nextLessonPosition(row.section_id);

    const { error } = await supabase
      .from("lessons")
      .update({ ...row, position })
      .eq("id", lessonId.data);
    if (error) {
      logError("update lesson", error);
      return { error: GENERIC_ERROR, values };
    }
    if (existing.file_path && existing.file_path !== row.file_path) {
      await removeFiles([existing.file_path]); // replaced or no longer a PDF
    }
  } else {
    const { error } = await supabase
      .from("lessons")
      .insert({ ...row, position: await nextLessonPosition(row.section_id) });
    if (error) {
      logError("create lesson", error);
      return { error: GENERIC_ERROR, values };
    }
  }

  refreshCatalogue();
  redirect(
    `/admin/courses/${courseId.data}?saved=lesson#section-${row.section_id}`,
  );
}

async function nextLessonPosition(sectionId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select("position")
    .eq("section_id", sectionId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.position ?? 0) + 1;
}
