import { ArrowLeftIcon, FileTextIcon } from "lucide-react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { getBunnyEmbedUrl } from "@/lib/bunny";
import { getCourseBySlug, getFreePreviewLesson } from "@/lib/courses/queries";
import { enrollPath } from "@/lib/courses/paths";
import { createPublicClient } from "@/lib/supabase/public";
import { cn } from "@/lib/utils";
import { STORAGE_BUCKETS } from "@/types";

export const metadata: Metadata = {
  title: "Free preview",
  robots: { index: false },
};

const SIGNED_URL_TTL = 60 * 60; // 1 hour

// Signed media URLs expire, so this page renders per request (inside Suspense).
async function Preview({
  params,
}: PageProps<"/courses/[slug]/preview/[lessonId]">) {
  const { slug, lessonId } = await params;
  const detail = await getCourseBySlug(slug);
  if (!detail) notFound();

  // Anonymous RLS read: returns the lesson only if it is a free preview of
  // this published course. Paid lessons come back null.
  const lesson = await getFreePreviewLesson(lessonId, detail.course.id);
  if (!lesson) notFound();

  await io(); // signed URLs below depend on the current time

  let player: React.ReactNode = <Unavailable />;
  if (lesson.type === "video" && lesson.bunny_video_id) {
    const src = getBunnyEmbedUrl(lesson.bunny_video_id, SIGNED_URL_TTL);
    if (src) {
      player = (
        <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
          <iframe
            src={src}
            title={lesson.title}
            loading="lazy"
            allow="accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        </div>
      );
    }
  } else if (lesson.type === "pdf" && lesson.file_path) {
    const { data } = await createPublicClient()
      .storage.from(STORAGE_BUCKETS.lessonFiles)
      .createSignedUrl(lesson.file_path, SIGNED_URL_TTL);
    if (data?.signedUrl) {
      player = (
        <div className="grid gap-3">
          <iframe
            src={data.signedUrl}
            title={lesson.title}
            className="h-[70vh] w-full rounded-xl border bg-muted"
          />
          <a
            href={data.signedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 w-full text-base sm:w-auto",
            )}
          >
            <FileTextIcon />
            Open PDF
          </a>
        </div>
      );
    }
  }

  return (
    <>
      <div className="grid gap-1">
        <p className="text-sm text-muted-foreground">
          Free preview · {detail.course.title}
        </p>
        <h1 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
          {lesson.title}
        </h1>
      </div>
      {player}
      <div className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          Like it? Enroll to unlock every lesson in this course.
        </p>
        <Link
          href={enrollPath(slug)}
          className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}
        >
          Enroll now
        </Link>
      </div>
      <Link
        href={`/courses/${slug}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Back to course
      </Link>
    </>
  );
}

function Unavailable() {
  return (
    <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed bg-muted/40 p-6 text-center text-sm text-muted-foreground">
      This preview isn&apos;t available yet. Please check back soon.
    </div>
  );
}

export default function PreviewPage(
  props: PageProps<"/courses/[slug]/preview/[lessonId]">,
) {
  return (
    <section className="mx-auto grid max-w-4xl gap-5 px-4 py-8 sm:px-6">
      <Suspense
        fallback={
          <div className="aspect-video animate-pulse rounded-xl bg-muted" />
        }
      >
        <Preview {...props} />
      </Suspense>
    </section>
  );
}
