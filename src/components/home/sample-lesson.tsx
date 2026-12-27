import { ArrowRight, Check, Play } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { PreviewPlayer } from "@/components/courses/preview-player";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { enrollPath } from "@/lib/courses/paths";
import { getFreePreview } from "@/lib/courses/preview-media";
import { getHomeSampleLesson } from "@/lib/courses/queries";
import { getSiteSettings } from "@/lib/settings/queries";
import { cn } from "@/lib/utils";

type Sample = NonNullable<Awaited<ReturnType<typeof getHomeSampleLesson>>>;

/**
 * "Try a real lesson — free": the free-preview video chosen at /admin/settings
 * (home_sample). Hidden when none is chosen or it is no longer a free preview.
 * Title and course are cached; the Bunny embed URL is signed per request.
 */
export async function SampleLesson({
  className,
  band,
}: {
  className?: string;
  /** Home page band chain (alternating background, globals.css). */
  band?: "a" | "b";
}) {
  const { homeSample } = await getSiteSettings();
  if (!homeSample.lesson_id) return null;
  const sample = await getHomeSampleLesson(homeSample.lesson_id);
  if (!sample) return null;
  const { course } = sample;

  return (
    <section
      aria-labelledby="sample-title"
      data-band={band}
      className={className}
    >
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading
            id="sample-title"
            eyebrow="Free sample"
            title="Try a real lesson — free"
          />
        </Reveal>
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12">
          <Reveal className="lg:order-2">
            <p className="font-heading text-lg font-semibold text-foreground">
              {course.code ? `${course.code} · ` : ""}
              {course.title}
            </p>
            <p className="mt-1 text-base text-muted-foreground">
              {sample.lessonTitle} · {course.university}
            </p>
            {homeSample.points.length > 0 && (
              <>
                <p className="mt-6 text-sm font-semibold tracking-wide text-foreground uppercase">
                  What you&apos;ll learn
                </p>
                <ul className="mt-4 flex flex-col gap-4">
                  {homeSample.points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-4 text-base text-foreground"
                    >
                      <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                        <Check aria-hidden className="size-3" strokeWidth={3} />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href={`/courses/${course.slug}`}
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                Watch more free previews
                <ArrowRight aria-hidden />
              </Link>
              <Link
                href={enrollPath(course.slug)}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "w-full sm:w-auto",
                )}
              >
                Enroll
              </Link>
            </div>
          </Reveal>
          <Reveal className="lg:order-1">
            <div className="rounded-band border bg-surface p-2 shadow-lift sm:p-4">
              <Suspense fallback={<PlayerPoster sample={sample} />}>
                <SamplePlayer sample={sample} />
              </Suspense>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

async function SamplePlayer({ sample }: { sample: Sample }) {
  const preview = await getFreePreview(sample.lessonId, sample.course.id);
  if (preview?.media?.kind === "video") {
    return <PreviewPlayer src={preview.media.src} title={sample.lessonTitle} />;
  }
  // Bunny not configured or the video is unavailable: open the preview page.
  return <PlayerPoster sample={sample} link />;
}

/** Same size as the player, so nothing shifts when it streams in. */
function PlayerPoster({
  sample,
  link = false,
}: {
  sample: Sample;
  link?: boolean;
}) {
  const inner = (
    <>
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(30_58_138/0.7),transparent_60%)]"
      />
      <span
        aria-hidden
        className="relative flex size-16 items-center justify-center rounded-full bg-white shadow-lift"
      >
        <Play className="ml-1 size-7 fill-navy text-navy" />
      </span>
      <span className="relative px-6 text-center text-sm font-semibold text-white/90">
        {sample.lessonTitle}
      </span>
    </>
  );
  const box =
    "relative flex aspect-video flex-col items-center justify-center gap-4 overflow-hidden rounded-card bg-ink";
  return link ? (
    <Link
      href={`/courses/${sample.course.slug}/preview/${sample.lessonId}`}
      aria-label={`Watch free preview: ${sample.lessonTitle}`}
      className={cn(
        box,
        "focus-visible:ring-4 focus-visible:ring-primary/50 focus-visible:outline-none",
      )}
    >
      {inner}
    </Link>
  ) : (
    <div className={box}>{inner}</div>
  );
}
