import {
  BookOpenIcon,
  CalendarIcon,
  CheckCircle2Icon,
  ClockIcon,
  GraduationCapIcon,
  PlayIcon,
  RadioIcon,
  TriangleAlertIcon,
  UserIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AnnouncementList } from "@/components/announcements/announcement-list";
import { FormAlert } from "@/components/auth/form-parts";
import { ProgressSummary } from "@/components/learn/lesson-list";
import { StatusSteps } from "@/components/payments/status-steps";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/ui/status-pill";
import { getMyAnnouncements } from "@/lib/announcements/queries";
import { getProfile } from "@/lib/auth/session";
import {
  formatDate,
  formatDateTime,
  formatLiveAt,
  formatLkr,
  LESSON_TYPE_LABEL,
} from "@/lib/courses/format";
import { subjectOf } from "@/lib/courses/subject";
import { coursePlayerPath, enrollPath } from "@/lib/courses/paths";
import { getDashboardLearning } from "@/lib/learn/queries";
import {
  getMyCoursesAndPayments,
  type DashboardCourse,
  type DashboardPayment,
} from "@/lib/payments/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const MESSAGES: Record<string, string> = {
  "password-updated": "Your password was updated.",
};

/** Warn when access ends within two weeks. */
const EXPIRY_WARNING_DAYS = 14;

function daysLeft(iso: string) {
  return Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000);
}

async function DashboardContent({ searchParams }: PageProps<"/dashboard">) {
  const [profile, params] = await Promise.all([getProfile(), searchParams]);
  const message =
    typeof params.message === "string" ? MESSAGES[params.message] : undefined;
  const firstName = profile?.full_name?.split(" ")[0];
  const { courses, ended, updates } = profile
    ? await getMyCoursesAndPayments(profile.id)
    : { courses: [], ended: [], updates: [] };
  const courseIds = courses.map((c) => c.courseId);
  const [learning, announcements] = await Promise.all([
    profile
      ? getDashboardLearning(profile.id, courseIds)
      : getDashboardLearning("", []),
    getMyAnnouncements(courseIds),
  ]);
  const bySlug = new Map(courses.map((c) => [c.courseId, c]));
  const cont = learning.continueWith;
  const contCourse = cont ? bySlug.get(cont.courseId) : undefined;
  const live = learning.nextLive;
  const liveCourse = live ? bySlug.get(live.courseId) : undefined;

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 sm:py-10">
      {message && <FormAlert message={message} />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Your dashboard</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Hi{firstName ? `, ${firstName}` : ""} 👋
          </h1>
          {profile?.university && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-muted-foreground">
              <GraduationCapIcon aria-hidden className="size-4" />
              <span>{profile.university}</span>
            </p>
          )}
        </div>
        <Link
          href="/dashboard/profile"
          className={buttonVariants({ variant: "secondary" })}
        >
          <UserIcon aria-hidden /> My profile
        </Link>
      </div>

      <ul className="grid gap-3 sm:grid-cols-3" aria-label="Your progress">
        <StatTile
          icon={<BookOpenIcon aria-hidden className="size-5" />}
          label="Active courses"
          value={String(courses.length)}
        />
        <StatTile
          icon={<CheckCircle2Icon aria-hidden className="size-5" />}
          label="Lessons completed"
          value={String(learning.lessonsCompleted)}
        />
        <StatTile
          icon={<RadioIcon aria-hidden className="size-5" />}
          label="Next live class"
          value={live ? formatLiveAt(live.liveAt) : "None scheduled"}
          detail={live ? live.title : undefined}
          href={
            live && liveCourse
              ? `/learn/${liveCourse.slug}/${live.lessonId}`
              : undefined
          }
          small
        />
      </ul>

      {updates.length > 0 && (
        <section aria-labelledby="payments" className="grid gap-3">
          <h2
            id="payments"
            className="font-heading text-xl font-semibold text-ink"
          >
            Payments
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {updates.map((p) => (
              <PaymentCard key={p.id} payment={p} />
            ))}
          </div>
        </section>
      )}

      {cont && contCourse && (
        <section
          aria-labelledby="continue"
          className="relative overflow-hidden rounded-band bg-ink p-6 text-white sm:p-8"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-primary/40 blur-3xl"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="grid min-w-0 gap-1">
              <h2
                id="continue"
                className="text-sm font-semibold tracking-wide text-white/70 uppercase"
              >
                Continue learning
              </h2>
              <p className="font-heading text-2xl font-semibold text-balance">
                {cont.title}
              </p>
              <p className="text-sm text-white/70">
                {contCourse.title} · {cont.sectionTitle} ·{" "}
                {LESSON_TYPE_LABEL[cont.type]}
              </p>
            </div>
            <Link
              href={`/learn/${contCourse.slug}/${cont.lessonId}`}
              className={buttonVariants({ variant: "white", size: "lg" })}
            >
              <PlayIcon aria-hidden /> Resume
            </Link>
          </div>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <section
          id="my-courses"
          aria-labelledby="my-courses-heading"
          className="grid scroll-mt-24 gap-4"
        >
          <h2
            id="my-courses-heading"
            className="font-heading text-xl font-semibold text-ink"
          >
            My courses
          </h2>
          {courses.length === 0 ? (
            <EmptyState
              icon={BookOpenIcon}
              title={
                updates.some((u) => u.status === "pending")
                  ? "Almost there"
                  : "No courses yet"
              }
              description={
                updates.some((u) => u.status === "pending")
                  ? "Your course opens here as soon as we confirm your payment."
                  : "You haven't enrolled in any courses yet."
              }
              action={
                <Link href="/courses" className={buttonVariants()}>
                  Browse courses
                </Link>
              }
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {courses.map((c) => (
                <CourseCard
                  key={c.courseId}
                  course={c}
                  progress={
                    learning.courses[c.courseId] ?? {
                      done: 0,
                      total: 0,
                      percent: 0,
                    }
                  }
                />
              ))}
            </ul>
          )}
          {ended.length > 0 && (
            <div className="grid gap-3 pt-2">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Access ended
              </h3>
              <ul className="grid gap-2">
                {ended.map((c) => (
                  <li
                    key={c.courseId}
                    data-testid="ended-course"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-card border bg-surface p-4"
                  >
                    <div>
                      <p className="font-medium text-ink">{c.title}</p>
                      {c.expiresAt && (
                        <p className="text-xs text-muted-foreground">
                          Ended on {formatDate(c.expiresAt)}
                        </p>
                      )}
                    </div>
                    <Link
                      href={enrollPath(c.slug)}
                      className={buttonVariants({ variant: "secondary" })}
                    >
                      Renew
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="announcements" className="grid gap-4">
          <h2
            id="announcements"
            className="font-heading text-xl font-semibold text-ink"
          >
            Announcements
          </h2>
          <AnnouncementList items={announcements} />
        </section>
      </div>
    </section>
  );
}

function StatTile({
  icon,
  label,
  value,
  detail,
  href,
  small,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail?: string;
  href?: string;
  small?: boolean;
}) {
  const inner = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
        {icon}
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span
          className={cn(
            "font-heading font-semibold text-ink",
            small ? "text-lg leading-snug" : "text-3xl leading-none",
          )}
        >
          {value}
        </span>
        {detail && (
          <span className="truncate text-xs text-muted-foreground">
            {detail}
          </span>
        )}
      </span>
    </>
  );
  const cls =
    "flex h-full items-start gap-4 rounded-card border bg-surface p-5 shadow-card";
  return (
    <li>
      {href ? (
        <Link href={href} className={cn(cls, "card-lift")}>
          {inner}
        </Link>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </li>
  );
}

function CourseCard({
  course,
  progress,
}: {
  course: DashboardCourse;
  progress: { done: number; total: number; percent: number };
}) {
  const left = course.expiresAt ? daysLeft(course.expiresAt) : null;
  const soon = left !== null && left <= EXPIRY_WARNING_DAYS;
  const subject = subjectOf({ title: course.title, slug: course.slug });
  return (
    <li
      className="flex flex-col gap-4 rounded-card border bg-surface p-5 shadow-card"
      data-testid="my-course"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-lg font-heading text-sm font-bold",
            subject.tint,
            subject.ink,
          )}
        >
          {subject.symbol}
        </span>
        <div className="grid min-w-0 gap-1">
          <p className="font-heading leading-snug font-semibold text-ink">
            {course.title}
          </p>
          {course.expiresAt && (
            <p
              className={cn(
                "inline-flex items-center gap-1 text-xs",
                soon ? "font-medium text-warning" : "text-muted-foreground",
              )}
              data-testid="expiry"
            >
              {soon ? (
                <ClockIcon aria-hidden className="size-3.5" />
              ) : (
                <CalendarIcon aria-hidden className="size-3.5" />
              )}
              {soon
                ? `Access ends in ${left} ${left === 1 ? "day" : "days"} (${formatDate(course.expiresAt)})`
                : `Access until ${formatDate(course.expiresAt)}`}
            </p>
          )}
        </div>
      </div>
      <ProgressSummary
        progress={{
          percent: progress.percent,
          completed: progress.done,
          total: progress.total,
        }}
      />
      <Link
        href={coursePlayerPath(course.slug)}
        className={cn(buttonVariants(), "mt-auto")}
      >
        {progress.percent > 0 ? "Continue" : "Start course"}
      </Link>
    </li>
  );
}

function PaymentCard({ payment }: { payment: DashboardPayment }) {
  const rejected = payment.status === "rejected";
  return (
    <article
      data-testid="payment-card"
      className={cn(
        "grid gap-4 rounded-card border bg-surface p-5 shadow-card",
        rejected ? "border-danger/40" : "border-warning/30",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-heading font-semibold text-ink">
            {payment.course.title}
          </p>
          <p className="text-xs text-muted-foreground">
            Reference{" "}
            <span className="font-mono font-medium text-ink">
              {payment.reference_code}
            </span>{" "}
            · {formatLkr(payment.amount_lkr)}
          </p>
        </div>
        <StatusPill
          status={payment.status}
          label={rejected ? "Not accepted" : "Checking"}
        />
      </div>

      {rejected ? (
        <>
          <div className="flex gap-2 rounded-lg bg-danger-soft p-3 text-sm text-ink">
            <TriangleAlertIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-danger"
            />
            <p>
              <span className="font-medium">Reason: </span>
              <span data-testid="reject-reason">{payment.reject_reason}</span>
            </p>
          </div>
          <Link
            href={enrollPath(payment.course.slug)}
            className={buttonVariants()}
          >
            Upload a new slip
          </Link>
        </>
      ) : (
        <StatusSteps
          status="pending"
          uploadedAt={
            payment.submitted_at
              ? formatDateTime(payment.submitted_at)
              : undefined
          }
        />
      )}
    </article>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 sm:py-10">
      <Skeleton className="h-12 w-64" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-24 rounded-card" />
        <Skeleton className="h-24 rounded-card" />
        <Skeleton className="h-24 rounded-card" />
      </div>
      <Skeleton className="h-36 rounded-band" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-48 rounded-card" />
        <Skeleton className="h-48 rounded-card" />
      </div>
    </div>
  );
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent {...props} />
    </Suspense>
  );
}
