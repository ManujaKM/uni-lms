import "server-only";

import { io } from "next/cache";

import { getBunnyEmbedUrl } from "@/lib/bunny";
import { getFreePreviewLesson } from "@/lib/courses/queries";
import { createPublicClient } from "@/lib/supabase/public";
import { STORAGE_BUCKETS } from "@/types";

const SIGNED_URL_TTL = 60 * 60; // 1 hour

export type PreviewMedia =
  { kind: "video"; src: string } | { kind: "pdf"; url: string } | null;

/**
 * A free-preview lesson with short-lived signed media URLs. The lesson is read
 * as anon, so RLS only returns lessons marked is_free_preview on a published
 * course: paid lessons come back null. Request-time only (call inside Suspense).
 */
export async function getFreePreview(lessonId: string, courseId: string) {
  const lesson = await getFreePreviewLesson(lessonId, courseId);
  if (!lesson) return null;

  await io(); // signed URLs below depend on the current time

  let media: PreviewMedia = null;
  if (lesson.type === "video" && lesson.bunny_video_id) {
    const src = getBunnyEmbedUrl(lesson.bunny_video_id, SIGNED_URL_TTL);
    if (src) media = { kind: "video", src };
  } else if (lesson.type === "pdf" && lesson.file_path) {
    const { data } = await createPublicClient()
      .storage.from(STORAGE_BUCKETS.lessonFiles)
      .createSignedUrl(lesson.file_path, SIGNED_URL_TTL);
    if (data?.signedUrl) media = { kind: "pdf", url: data.signedUrl };
  }
  return { lesson, media };
}
