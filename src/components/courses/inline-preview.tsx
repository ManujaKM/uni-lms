import { FileText, PlayCircle } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getFreePreview } from "@/lib/courses/preview-media";

import { PreviewPlayer } from "./preview-player";

/** The course's first free preview, playable right on the course page. */
export async function InlinePreview({
  courseId,
  courseSlug,
  lessonId,
}: {
  courseId: string;
  courseSlug: string;
  lessonId: string;
}) {
  const preview = await getFreePreview(lessonId, courseId);
  if (!preview) return null;
  const { lesson, media } = preview;
  const pageHref = `/courses/${courseSlug}/preview/${lesson.id}`;

  if (media?.kind === "video") {
    return <PreviewPlayer src={media.src} title={lesson.title} />;
  }
  return (
    <div className="flex flex-col items-start gap-4 rounded-card border bg-surface p-6 shadow-card sm:flex-row sm:items-center">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
        {lesson.type === "pdf" ? (
          <FileText aria-hidden className="size-6" />
        ) : (
          <PlayCircle aria-hidden className="size-6" />
        )}
      </span>
      <div className="flex-1">
        <p className="font-heading text-lg font-semibold text-foreground">
          {lesson.title}
        </p>
        <p className="text-base text-muted-foreground">
          {lesson.type === "pdf"
            ? "Free PDF notes from this course."
            : "Free preview lesson."}
        </p>
      </div>
      <Link
        href={pageHref}
        className={buttonVariants({ variant: "secondary" })}
      >
        Open preview
      </Link>
    </div>
  );
}
