import { ArrowLeft, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PreviewPlayer } from "@/components/courses/preview-player";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatLkr } from "@/lib/courses/format";
import { enrollPath } from "@/lib/courses/paths";
import { getFreePreview } from "@/lib/courses/preview-media";
import { getCourseBySlug } from "@/lib/courses/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Free preview",
  robots: { index: false },
};

// Signed media URLs expire, so this page renders per request (inside Suspense).
async function Preview({
  params,
}: PageProps<"/courses/[slug]/preview/[lessonId]">) {
  const { slug, lessonId } = await params;
  const detail = await getCourseBySlug(slug);
  if (!detail) notFound();

  // Anonymous RLS read: only free previews of this published course.
  const preview = await getFreePreview(lessonId, detail.course.id);
  if (!preview) notFound();
  const { lesson, media } = preview;

  return (
    <>
      <Link
        href={`/courses/${slug}`}
        className="inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-medium text-muted-foreground hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> Back to course
      </Link>
      <div className="flex flex-col gap-2">
        <Badge variant="success" className="self-start">
          Free preview
        </Badge>
        <h1 className="text-title">{lesson.title}</h1>
        <p className="text-[15px] text-muted-foreground">
          {detail.course.title}
        </p>
      </div>

      {media?.kind === "video" ? (
        <PreviewPlayer src={media.src} title={lesson.title} />
      ) : media?.kind === "pdf" ? (
        <div className="flex flex-col gap-3">
          <iframe
            src={media.url}
            title={lesson.title}
            className="h-[70vh] w-full rounded-card border bg-muted"
          />
          <a
            href={media.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "secondary" }),
              "w-full sm:w-auto sm:self-start",
            )}
          >
            <FileText aria-hidden />
            Open PDF
          </a>
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-card border border-dashed bg-surface p-6 text-center text-[15px] text-muted-foreground">
          This preview isn&apos;t available yet. Please check back soon.
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-card bg-primary p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-xl font-semibold">Like it?</p>
          <p className="text-white/85">
            Enroll to unlock every lesson for 6 months ·{" "}
            {formatLkr(detail.course.price_lkr)}
          </p>
        </div>
        <Link
          href={enrollPath(slug)}
          className={buttonVariants({ variant: "white", size: "lg" })}
        >
          Enroll now
        </Link>
      </div>
    </>
  );
}

export default function PreviewPage(
  props: PageProps<"/courses/[slug]/preview/[lessonId]">,
) {
  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6 lg:py-12">
      <Suspense fallback={<Skeleton className="aspect-video rounded-card" />}>
        <Preview {...props} />
      </Suspense>
    </section>
  );
}
