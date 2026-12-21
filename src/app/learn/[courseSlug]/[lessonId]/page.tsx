import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  FileTextIcon,
  ListIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { AnnouncementList } from "@/components/announcements/announcement-list";
import { CompleteButton } from "@/components/learn/complete-button";
import { LessonTabs } from "@/components/learn/lesson-tabs";
import {
  LessonList,
  ProgressSummary,
  lessonHref,
} from "@/components/learn/lesson-list";
import { VideoPlayer } from "@/components/learn/video-player";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCourseAnnouncementsForStudent } from "@/lib/announcements/queries";
import { displayPhone } from "@/lib/auth/constants";
import { requireUser } from "@/lib/auth/session";
import {
  formatDate,
  formatLiveAt,
  LESSON_TYPE_LABEL,
} from "@/lib/courses/format";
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
  const position = lessons.findIndex((l) => l.id === lessonId) + 1;
  const notes = open.filter((l) => l.type === "pdf");
  const announcements = isEnrolled
    ? ((await getCourseAnnouncementsForStudent(course.id)) ?? [])
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-6">
      {/* Course header with overall progress. */}
      <header className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-card border bg-surface px-4 py-3 shadow-card sm:px-5">
        <div className="grid min-w-0 gap-0.5">
          <Link
            href={coursePage}
            className="inline-flex min-h-8 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-ink"
          >
            <ArrowLeftIcon aria-hidden className="size-4 shrink-0" />
            <span className="truncate">{course.title}</span>
          </Link>
          {ctx.accessUntil && (
            <p className="text-xs text-muted-foreground">
              Access until {formatDate(ctx.accessUntil)}
            </p>
          )}
        </div>
        {tracksProgress && (
          <div className="w-full sm:w-64">
            <ProgressSummary progress={progress} compact />
          </div>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <article className="grid min-w-0 content-start gap-5">
          <LessonBody
            media={media}
            title={current.title}
            watermark={watermarkText(ctx.profile, user.email)}
          />

          <div className="grid gap-1">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              {current.sectionTitle}
            </p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {current.title}
            </h1>
          </div>

          {!isEnrolled && !isAdmin && (
            <div className="flex flex-col gap-3 rounded-card border border-primary/20 bg-primary-soft p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink">
                This is a free preview. Enroll to unlock every lesson.
              </p>
              <Link href={enrollPath(course.slug)} className={buttonVariants()}>
                Enroll now
              </Link>
            </div>
          )}

          {/* Previous / Mark complete / Next */}
          <div className="grid gap-3">
            {tracksProgress && (
              <CompleteButton
                key={`${current.id}-${current.completed}`}
                lessonId={current.id}
                completed={current.completed}
                nextHref={next ? lessonHref(course.slug, next.id) : undefined}
              />
            )}
            <nav
              aria-label="Lesson navigation"
              className="grid grid-cols-2 gap-3"
            >
              {prev && (
                <NavLink
                  lesson={prev}
                  courseSlug={course.slug}
                  direction="prev"
                  wide={!next}
                />
              )}
              {next && (
                <NavLink
                  lesson={next}
                  courseSlug={course.slug}
                  direction="next"
                  wide={!prev}
                />
              )}
            </nav>
          </div>

          {/* Phones and tablets: course content right below the lesson. */}
          <details className="group rounded-card border bg-surface lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium text-ink [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <ListIcon aria-hidden className="size-4" /> Course content
              </span>
              <span className="inline-flex items-center gap-2 text-sm font-normal text-muted-foreground">
                {tracksProgress && <span>{progress.percent}% done</span>}
                <ChevronDownIcon
                  aria-hidden
                  className="size-4 transition-transform group-open:rotate-180"
                />
              </span>
            </summary>
            <div className="border-t p-3">
              <LessonList
                courseSlug={course.slug}
                lessons={lessons}
                currentId={current.id}
              />
            </div>
          </details>

          <LessonTabs
            tabs={[
              {
                id: "overview",
                label: "Overview",
                content: (
                  <dl className="grid gap-3 text-sm sm:grid-cols-3">
                    <Fact label="Lesson">
                      {position} of {lessons.length}
                    </Fact>
                    <Fact label="Type">{LESSON_TYPE_LABEL[current.type]}</Fact>
                    <Fact label="Status">
                      {current.completed ? "Completed" : "Not finished yet"}
                    </Fact>
                  </dl>
                ),
              },
              {
                id: "notes",
                label: "Notes & files",
                count: notes.length,
                content:
                  notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No PDF notes for this course yet.
                    </p>
                  ) : (
                    <ul className="grid gap-2">
                      {notes.map((n) => (
                        <li key={n.id}>
                          <Link
                            href={lessonHref(course.slug, n.id)}
                            className="flex min-h-12 items-center gap-3 rounded-lg border bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-primary/40"
                          >
                            <FileTextIcon
                              aria-hidden
                              className="size-4 shrink-0 text-primary"
                            />
                            <span className="min-w-0 flex-1">{n.title}</span>
                            <span className="text-xs font-normal text-muted-foreground">
                              {n.sectionTitle}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ),
              },
              {
                id: "announcements",
                label: "Announcements",
                count: announcements.length,
                content: (
                  <AnnouncementList
                    items={announcements}
                    showCourse={false}
                    emptyText={
                      isEnrolled
                        ? "No announcements for this course yet."
                        : "Course announcements are for enrolled students."
                    }
                  />
                ),
              },
            ]}
          />
        </article>

        {/* Desktop: sticky curriculum sidebar. */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 grid max-h-[calc(100vh-6rem)] gap-3 overflow-y-auto rounded-card border bg-surface p-3 shadow-card">
            <h2 className="px-2 pt-1 font-heading font-semibold text-ink">
              Course content
            </h2>
            <LessonList
              courseSlug={course.slug}
              lessons={lessons}
              currentId={current.id}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-surface p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{children}</dd>
    </div>
  );
}

function NavLink({
  lesson,
  courseSlug,
  direction,
  wide,
}: {
  lesson: PlayerLesson;
  courseSlug: string;
  direction: "prev" | "next";
  /** The only link: use the full row (on desktop keep its side). */
  wide?: boolean;
}) {
  const isNext = direction === "next";
  return (
    <Link
      href={lessonHref(courseSlug, lesson.id)}
      rel={direction}
      className={cn(
        "flex min-h-14 flex-col justify-center gap-0.5 rounded-lg border bg-surface px-3 py-2 transition-colors hover:border-primary/40",
        isNext && "items-end text-right",
        wide ? "col-span-2 sm:col-span-1" : "",
        isNext && wide && "sm:col-start-2",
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
            className="h-[75vh] w-full rounded-card border bg-muted"
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={media.url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "secondary" })}
            >
              <FileTextIcon aria-hidden /> Open PDF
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
        <div className="flex aspect-video items-center justify-center rounded-card border border-dashed bg-surface p-6 text-center text-sm text-muted-foreground">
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
    <div className="grid gap-4 rounded-card border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <CalendarIcon aria-hidden className="size-5" />
        </span>
        <div className="grid gap-0.5">
          <p className="text-sm text-muted-foreground">
            Live class (Sri Lanka time)
          </p>
          <p
            className="font-heading text-lg font-semibold text-ink"
            data-testid="live-at"
          >
            {at ? formatLiveAt(at) : "Date to be announced"}
          </p>
          <p
            className={cn(
              "text-sm font-medium",
              status === "live" && "text-success",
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
          className={buttonVariants({
            variant: status === "ended" ? "secondary" : "default",
          })}
        >
          <ExternalLinkIcon aria-hidden /> Join the class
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
    <div className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-6 sm:px-6">
      <Skeleton className="h-16 rounded-card" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid content-start gap-4">
          <Skeleton className="aspect-video rounded-card" />
          <Skeleton className="h-8 w-2/3" />
        </div>
        <Skeleton className="hidden h-96 rounded-card lg:block" />
      </div>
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
