"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getAuthUser } from "@/lib/auth/session";
import { reportError, trackServerEvent } from "@/lib/monitoring/server";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  lessonId: z.uuid(),
  completed: z.enum(["true", "false"]).transform((v) => v === "true"),
  /** Optional: go here afterwards ("Complete and continue"). */
  next: z
    .string()
    .regex(/^\/learn\/[a-z0-9-]+\/[0-9a-f-]{36}$/)
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export type ProgressState = { error?: string };

/**
 * Marks a lesson complete or not complete for the signed-in student.
 * RLS allows it only for lessons of courses they are actively enrolled in.
 */
export async function setLessonComplete(
  _prev: ProgressState,
  formData: FormData,
): Promise<ProgressState> {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const parsed = schema.safeParse({
    lessonId: formData.get("lessonId"),
    completed: formData.get("completed"),
    next: formData.get("next") ?? "",
  });
  if (!parsed.success) return { error: "Invalid request." };
  const { lessonId, completed, next } = parsed.data;

  const supabase = await createClient();
  const { error } = completed
    ? await supabase
        .from("lesson_progress")
        .insert({ user_id: user.id, lesson_id: lessonId })
    : await supabase
        .from("lesson_progress")
        .delete()
        .eq("user_id", user.id)
        .eq("lesson_id", lessonId);

  // 23505: already marked (double click, two tabs): that's fine.
  if (error && error.code !== "23505") {
    if (error.code !== "42501") reportError("learn", "set-progress", error);
    return {
      error:
        error.code === "42501"
          ? "Your access to this course has ended."
          : "Could not save your progress. Please try again.",
    };
  }

  if (completed && !error) {
    trackServerEvent("lesson_completed", async () => {
      const { data } = await supabase
        .from("lessons")
        .select("type, section:sections(course:courses(slug))")
        .eq("id", lessonId)
        .maybeSingle();
      const course = data?.section?.course?.slug;
      return data && course ? { course, type: data.type } : null;
    });
  }

  if (next) redirect(next);
  refresh();
  return {};
}
