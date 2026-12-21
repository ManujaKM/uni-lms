import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  ExternalLinkIcon,
  FileTextIcon,
  ListIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { CompleteButton } from "@/components/learn/complete-button";
import {
  LessonList,
  ProgressSummary,
  lessonHref,
} from "@/components/learn/lesson-list";
import { VideoPlayer } from "@/components/learn/video-player";
import { buttonVariants } from "@/components/ui/button";
import { displayPhone } from "@/lib/auth/constants";
import { requireUser } from "@/lib/auth/session";
import { formatDate, formatLiveAt } from "@/lib/courses/format";
import { enrollPath } from "@/lib/courses/paths";
import {
  getLearnCourse,
  getLessonContent,
  signLessonMedia,
  type LessonMedia,
  type PlayerLesson,
} from "@/lib/learn/queries";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types";

export const metadata: Metadata = {
  title: "Lesson",
  robots: { index: false },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** "Nimal Perera · 077 123 4567" (falls back to the email). */
function watermarkText(profile: Profile | null, email: string | null) {
  const phone = displayPhone(profile?.phone);
  return [profile?.full_name, phone || email].filter(Boolean).join(" · ");
}

async function Player({ params }: PageProps<"/learn/[courseSlug]/[lessonId]">) {
  const { courseSlug, lessonId } = await params;
  const user = await requireUser(`/learn/${courseSlug}/${lessonId}`);
  const coursePage = `/courses/${courseSlug}`;
  if (!UUID.test(lessonId)) notFound();

  const ctx = await getLearnCourse(courseSlug);
  if (!ctx) notFound();
  const { course, lessons, isEnrolled, isAdmin, progress } = ctx;

  // Access: active, unexpired enrollment, admin, or a free-preview lesson.
  const current = lessons.find((l) => l.id === lessonId);
  if (!current || !current.accessible) redirect(coursePage);
  const content = await getLessonContent(lessonId, course.id);
  if (!content) redirect(coursePage);

  const media = await signLessonMedia(content, {
    canSeeLiveLink: isEnrolled || isAdmin,
  });

  const open = lessons.filter((l) => l.accessible);
  const index = open.findIndex((l) => l.id === lessonId);
  const prev = open[index - 1];
  const next = open[index + 1];
  const tracksProgress = isEnrolled;

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-4 sm:px-6 sm:py-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <article className="grid content-start gap-5">
        <div className="grid gap-1">
          <Link
            href={coursePage}
            className="inline-flex min-h-11 items-center gap-1 justify-self-start text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" /> {course.title}
          </Link>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {current.sectionTitle}
          </p>
          <h1 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
            {current.title}
          </h1>
        </div>

        <LessonBody
          media={media}
          title={current.title}
          watermark={watermarkText(ctx.profile, user.email)}
        />

        {!isEnrolled && !isAdmin && (
          <div className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">
              This is a free preview. Enroll to unlock every lesson.
            </p>
            <Link
              href={enrollPath(course.slug)}
              className={cn(buttonVariants(), "h-11 px-5 text-base")}
            >
              Enroll now
            </Link>
          </div>
        )}

        {tracksProgress && (
          <CompleteButton
            key={`${current.id}-${current.completed}`}
            lessonId={current.id}
            completed={current.completed}
            nextHref={next ? lessonHref(course.slug, next.id) : undefined}
          />
        )}

        <nav aria-label="Lesson navigation" className="grid grid-cols-2 gap-3">
          {prev ? (
            <NavLink lesson={prev} courseSlug={course.slug} direction="prev" />
          ) : (
            <span />
          )}
          {next && (
            <NavLink lesson={next} courseSlug={course.slug} direction="next" />
          )}
        </nav>

        {/* Phones and tablets: course content below the lesson. */}
        <details className="group rounded-xl border lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <ListIcon className="size-4" /> Course content
            </span>
            {tracksProgress && (
              <span className="text-sm font-normal text-muted-foreground">
                {progress.percent}% done
              </span>
            )}
          </summary>
          <div className="grid gap-4 border-t p-3">
            {tracksProgress && <ProgressSummary progress={progress} />}
            {ctx.accessUntil && (
              <p className="text-xs text-muted-foreground">
                Access until {formatDate(ctx.accessUntil)}
              </p>
            )}
            <LessonList
              courseSlug={course.slug}
              lessons={lessons}
              currentId={current.id}
            />
          </div>
        </details>
      </article>

      {/* Desktop: sticky sidebar. */}
      <aside className="hidden lg:block">
        <div className="sticky top-20 grid max-h-[calc(100vh-6rem)] gap-4 overflow-y-auto rounded-xl border p-3">
          <h2 className="px-2 pt-1 font-medium">Course content</h2>
          {tracksProgress && (
            <div className="grid gap-1 px-2">
              <ProgressSummary progress={progress} />
              {ctx.accessUntil && (
                <p className="text-xs text-muted-foreground">
                  Access until {formatDate(ctx.accessUntil)}
                </p>
              )}
            </div>
          )}
          <LessonList
            courseSlug={course.slug}
            lessons={lessons}
            currentId={current.id}
          />
        </div>
      </aside>
    </div>
  );
}

function NavLink({
  lesson,
  courseSlug,
  direction,
}: {
  lesson: PlayerLesson;
  courseSlug: string;
  direction: "prev" | "next";
}) {
  const isNext = direction === "next";
  return (
    <Link
      href={lessonHref(courseSlug, lesson.id)}
      rel={direction}
      className={cn(
        "flex min-h-14 flex-col justify-center gap-0.5 rounded-xl border px-3 py-2 hover:bg-muted",
        isNext && "col-start-2 items-end text-right",
      )}
    >
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        {!isNext && <ArrowLeftIcon className="size-3" />}
        {isNext ? "Next" : "Previous"}
        {isNext && <ArrowRightIcon className="size-3" />}
      </span>
      <span className="line-clamp-2 text-sm font-medium">{lesson.title}</span>
    </Link>
  );
}

function LessonBody({
  media,
  title,
  watermark,
}: {
  media: LessonMedia;
  title: string;
  watermark: string;
}) {
  switch (media.kind) {
    case "video":
      return (
        <VideoPlayer src={media.embedUrl} title={title} watermark={watermark} />
      );
    case "pdf":
      return (
        <div className="grid gap-3">
          <iframe
            src={media.url}
            title={title}
            className="h-[75vh] w-full rounded-xl border bg-muted"
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={media.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 text-base",
              )}
            >
              <FileTextIcon /> Open PDF
            </a>
            <p className="text-xs text-muted-foreground">
              Private link, valid for {media.expiresInMinutes} minutes. Reload
              the page for a new one.
            </p>
          </div>
        </div>
      );
    case "live":
      return <LiveClass url={media.url} at={media.at} />;
    default:
      return (
        <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed bg-muted/40 p-6 text-center text-sm text-muted-foreground">
          This lesson isn&apos;t ready yet. Please check back soon.
        </div>
      );
  }
}

/** Class window for the "Live now" badge: 15 min before to 3 h after start. */
function liveStatus(at: string | null) {
  if (!at) return "unscheduled";
  const start = Date.parse(at);
  const now = Date.now();
  if (now < start - 15 * 60_000) return "upcoming";
  if (now <= start + 3 * 60 * 60_000) return "live";
  return "ended";
}

function LiveClass({ url, at }: { url: string | null; at: string | null }) {
  const status = liveStatus(at);
  return (
    <div className="grid gap-4 rounded-xl border p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <CalendarIcon className="size-5" />
        </span>
        <div className="grid gap-0.5">
          <p className="text-sm text-muted-foreground">
            Live class (Sri Lanka time)
          </p>
          <p className="text-lg font-semibold" data-testid="live-at">
            {at ? formatLiveAt(at) : "Date to be announced"}
          </p>
          <p
            className={cn(
              "text-sm font-medium",
              status === "live" && "text-emerald-700 dark:text-emerald-400",
              status === "ended" && "text-muted-foreground",
            )}
          >
            {
              {
                live: "● Live now",
                upcoming: "Starts soon. Join a few minutes early.",
                ended: "This class has ended.",
                unscheduled: "We'll post the time here.",
              }[status]
            }
          </p>
        </div>
      </div>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({
              variant: status === "ended" ? "outline" : "default",
            }),
            "h-11 text-base",
          )}
        >
          <ExternalLinkIcon /> Join the class
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">
          The join link is shown to enrolled students.
        </p>
      )}
    </div>
  );
}

function PlayerSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="grid content-start gap-4">
        <div className="h-7 w-2/3 animate-pulse rounded-lg bg-muted" />
        <div className="aspect-video animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="hidden h-96 animate-pulse rounded-xl bg-muted lg:block" />
    </div>
  );
}

export default function LessonPage(
  props: PageProps<"/learn/[courseSlug]/[lessonId]">,
) {
  return (
    <Suspense fallback={<PlayerSkeleton />}>
      <Player {...props} />
    </Suspense>
  );
}
