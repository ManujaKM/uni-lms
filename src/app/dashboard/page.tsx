import {
  BookOpenIcon,
  CheckCircle2Icon,
  EyeIcon,
  GraduationCapIcon,
  PlayIcon,
  PlusIcon,
  RadioIcon,
  TriangleAlertIcon,
  UserIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AnnouncementList } from "@/components/announcements/announcement-list";
import { FormAlert } from "@/components/auth/form-parts";
import { AnnouncementsPanel } from "@/components/dashboard/announcements-panel";
import { DashboardCourses } from "@/components/dashboard/dashboard-courses";
import { DashboardSkeleton } from "@/components/feedback/page-skeletons";
import { StatusSteps } from "@/components/payments/status-steps";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import {
  getMyAnnouncements,
  isNewAnnouncement,
} from "@/lib/announcements/queries";
import { getProfile } from "@/lib/auth/session";
import {
  formatDate,
  formatDateTime,
  formatLiveAt,
  formatLkr,
  LESSON_TYPE_LABEL,
} from "@/lib/courses/format";
import { enrollPath } from "@/lib/courses/paths";
import { courseArt } from "@/lib/courses/subject";
import { groupKey, type DashboardItem } from "@/lib/dashboard/courses";
import {
  getDashboardLearning,
  type DashboardLearning,
} from "@/lib/learn/queries";
import {
  getActiveStudentCounts,
  getAllCoursesForAdmin,
  getMyCoursesAndPayments,
  type DashboardCourse,
  type DashboardPayment,
} from "@/lib/payments/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const MESSAGES: Record<string, string> = {
  "password-updated": "Your password was updated.",
};

/** Whole days from now until `iso` (request time; the page is dynamic). */
function daysUntil(iso: string) {
  return Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000);
}

function toItem(
  c: DashboardCourse,
  learning: DashboardLearning,
  students: Record<string, number> | null,
): DashboardItem {
  const art = courseArt({
    title: c.title,
    short_code: c.shortCode,
    symbol: c.symbol,
    tint: c.tint,
  });
  const progress = learning.courses[c.courseId];
  return {
    courseId: c.courseId,
    title: c.title,
    slug: c.slug,
    code: c.code,
    credits: c.credits,
    symbol: art.symbol,
    tint: art.tint,
    university: c.university,
    year: c.year,
    semester: c.semester,
    isPublished: c.isPublished,
    priceLkr: c.priceLkr,
    expiresAt: c.expiresAt,
    daysLeft: c.expiresAt ? daysUntil(c.expiresAt) : null,
    lessons: progress?.total ?? 0,
    done: progress?.done ?? 0,
    percent: progress?.percent ?? 0,
    students: students ? (students[c.courseId] ?? 0) : null,
  };
}

/**
 * The student's current semester: the one they are working in (continue
 * learning), else the first with lessons left, else the latest.
 */
function currentGroupFor(
  items: DashboardItem[],
  continueCourseId: string | undefined,
) {
  const working = items.find((i) => i.courseId === continueCourseId);
  if (working) return groupKey(working);
  const unfinished = items.find((i) => i.lessons > 0 && i.percent < 100);
  if (unfinished) return groupKey(unfinished);
  const latest = items.toSorted(
    (a, b) => b.year - a.year || b.semester - a.semester,
  )[0];
  return latest ? groupKey(latest) : null;
}

async function DashboardContent({ searchParams }: PageProps<"/dashboard">) {
  const [profile, params] = await Promise.all([getProfile(), searchParams]);
  const message =
    typeof params.message === "string" ? MESSAGES[params.message] : undefined;
  const firstName = profile?.full_name?.split(" ")[0];
  const isAdmin = profile?.role === "admin";
  const [mine, allCourses, students] = await Promise.all([
    profile
      ? getMyCoursesAndPayments(profile.id)
      : { courses: [], ended: [], updates: [] },
    isAdmin ? getAllCoursesForAdmin() : null,
    isAdmin ? getActiveStudentCounts() : null,
  ]);
  const { ended, updates } = mine;
  const courses = allCourses ?? mine.courses;
  const courseIds = courses.map((c) => c.courseId);
  const [learning, announcements] = await Promise.all([
    getDashboardLearning(profile?.id ?? "", profile ? courseIds : []),
    getMyAnnouncements(courseIds),
  ]);
  const items = courses.map((c) => toItem(c, learning, students));
  const byId = new Map(items.map((c) => [c.courseId, c]));
  // Admins aren't taking courses, so they get no "continue learning".
  const cont = isAdmin ? null : learning.continueWith;
  const contCourse = cont ? byId.get(cont.courseId) : undefined;
  const live = learning.nextLive;
  const liveCourse = live ? byId.get(live.courseId) : undefined;
  const published = items.filter((i) => i.isPublished).length;
  const newCount = announcements.filter((a) =>
    isNewAnnouncement(a.created_at),
  ).length;

  const announcementsPanel = (
    <AnnouncementsPanel count={announcements.length} newCount={newCount}>
      <AnnouncementList items={announcements} />
    </AnnouncementsPanel>
  );
  const endedList =
    ended.length > 0 ? (
      <div className="grid gap-2 pt-2">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Access ended
        </h3>
        <ul className="grid gap-2">
          {ended.map((c) => (
            <li
              key={c.courseId}
              data-testid="ended-course"
              className="flex flex-wrap items-center justify-between gap-4 rounded-card border bg-surface p-4"
            >
              <div>
                <p className="font-medium text-foreground">{c.title}</p>
                {c.expiresAt && (
                  <p className="text-sm text-muted-foreground">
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
    ) : null;

  return (
    // Wider than other pages (7xl): the admin course table needs room beside
    // the announcements column.
    <section className="mx-auto grid w-full max-w-7xl gap-4 px-4 pt-6 pb-12 sm:px-6">
      {message && <FormAlert message={message} />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-title text-foreground">
            Hi{firstName ? `, ${firstName}` : ""} 👋
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            {isAdmin ? (
              <span>Admin · you can open every course</span>
            ) : (
              profile?.university && (
                <>
                  <GraduationCapIcon aria-hidden className="size-4" />
                  <span>{profile.university}</span>
                  {profile.degree_programme && (
                    <span>· {profile.degree_programme}</span>
                  )}
                </>
              )
            )}
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <Link
              href="/admin/courses/new"
              className={buttonVariants({ variant: "secondary" })}
            >
              <PlusIcon aria-hidden /> New course
            </Link>
          )}
          <Link
            href="/dashboard/profile"
            className={buttonVariants({ variant: "secondary" })}
          >
            <UserIcon aria-hidden /> My profile
          </Link>
        </div>
      </div>

      {cont && contCourse && (
        <section
          aria-labelledby="continue"
          className="relative overflow-hidden rounded-card bg-ink px-6 py-4 text-white"
          data-testid="continue-learning"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-gold/20 blur-3xl"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="grid min-w-0 gap-1">
              <h2
                id="continue"
                className="text-sm font-semibold tracking-wide text-on-dark uppercase"
              >
                Continue learning
              </h2>
              <p className="truncate font-heading text-lg font-semibold">
                {cont.title}
              </p>
              <p className="truncate text-sm text-on-dark">
                {contCourse.code ? `${contCourse.code} · ` : ""}
                {contCourse.title} · {LESSON_TYPE_LABEL[cont.type]}
              </p>
            </div>
            <Link
              href={`/learn/${contCourse.slug}/${cont.lessonId}`}
              className={buttonVariants({ variant: "white" })}
            >
              <PlayIcon aria-hidden /> Resume
            </Link>
          </div>
        </section>
      )}

      <ul
        className="grid gap-4 sm:grid-cols-3"
        aria-label={isAdmin ? "Courses at a glance" : "Your progress"}
      >
        {isAdmin ? (
          <>
            <StatTile
              icon={<BookOpenIcon aria-hidden className="size-5" />}
              label="All courses"
              value={String(items.length)}
            />
            <StatTile
              icon={<EyeIcon aria-hidden className="size-5" />}
              label="Published"
              value={String(published)}
              detail={`${items.length - published} drafts`}
            />
          </>
        ) : (
          <>
            <StatTile
              icon={<BookOpenIcon aria-hidden className="size-5" />}
              label="Active courses"
              value={String(items.length)}
            />
            <StatTile
              icon={<CheckCircle2Icon aria-hidden className="size-5" />}
              label="Lessons completed"
              value={String(learning.lessonsCompleted)}
            />
          </>
        )}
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
        <section aria-labelledby="payments" className="grid gap-4">
          <h2
            id="payments"
            className="font-heading text-lg font-semibold text-foreground"
          >
            Payments
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {updates.map((p) => (
              <PaymentCard key={p.id} payment={p} />
            ))}
          </div>
        </section>
      )}

      <section
        id="my-courses"
        aria-labelledby="my-courses-heading"
        className="grid min-w-0 scroll-mt-24 gap-4"
      >
        <h2
          id="my-courses-heading"
          className="font-heading text-lg font-semibold text-foreground"
        >
          {isAdmin ? "All courses" : "My courses"}
        </h2>
        {items.length === 0 ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
            <div className="grid content-start gap-6">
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
                    : isAdmin
                      ? "Create your first course to see it here."
                      : "You haven't enrolled in any courses yet."
                }
                action={
                  <Link
                    href={isAdmin ? "/admin/courses/new" : "/courses"}
                    className={buttonVariants()}
                  >
                    {isAdmin ? "New course" : "Browse courses"}
                  </Link>
                }
              />
              {endedList}
            </div>
            {announcementsPanel}
          </div>
        ) : (
          <DashboardCourses
            mode={isAdmin ? "admin" : "student"}
            items={items}
            currentGroup={
              isAdmin ? null : currentGroupFor(items, cont?.courseId)
            }
            aside={announcementsPanel}
            after={endedList}
          />
        )}
      </section>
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
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
        {icon}
      </span>
      <span className="grid min-w-0 gap-1">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span
          className={cn(
            "font-heading font-semibold text-foreground",
            small ? "text-base leading-snug" : "text-h3 leading-none",
          )}
        >
          {value}
        </span>
        {detail && (
          <span className="truncate text-sm text-muted-foreground">
            {detail}
          </span>
        )}
      </span>
    </>
  );
  const cls =
    "flex h-full items-center gap-4 rounded-card border bg-surface px-4 py-2 shadow-card";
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

function PaymentCard({ payment }: { payment: DashboardPayment }) {
  const rejected = payment.status === "rejected";
  return (
    <article
      data-testid="payment-card"
      className={cn(
        "grid gap-4 rounded-card border bg-surface p-6 shadow-card",
        rejected ? "border-danger/40" : "border-warning/30",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-heading font-semibold text-foreground">
            {payment.course.title}
          </p>
          <p className="text-sm text-muted-foreground">
            Reference{" "}
            <span className="font-mono font-medium text-foreground">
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
          <div className="flex gap-2 rounded-lg bg-danger-soft p-4 text-sm text-foreground">
            <TriangleAlertIcon
              aria-hidden
              className="mt-1 size-4 shrink-0 text-danger"
            />
            <p>
              <span className="font-medium">Reason: </span>
              <span data-testid="reject-reason">{payment.reject_reason}</span>
            </p>
          </div>
          <Link
            href={enrollPath(payment.course.slug)}
            className={cn(buttonVariants(), "w-full sm:w-auto")}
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

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent {...props} />
    </Suspense>
  );
}
