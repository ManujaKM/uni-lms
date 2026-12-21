import { ClockIcon, TriangleAlertIcon, UserIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AnnouncementList } from "@/components/announcements/announcement-list";
import { FormAlert } from "@/components/auth/form-parts";
import { ProgressSummary } from "@/components/learn/lesson-list";
import { StatusSteps } from "@/components/payments/status-steps";
import { buttonVariants } from "@/components/ui/button";
import { getMyAnnouncements } from "@/lib/announcements/queries";
import { getProfile } from "@/lib/auth/session";
import { formatDate, formatDateTime, formatLkr } from "@/lib/courses/format";
import { coursePlayerPath, enrollPath } from "@/lib/courses/paths";
import { getCourseProgress } from "@/lib/learn/queries";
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
  const [progress, announcements] = await Promise.all([
    profile
      ? getCourseProgress(profile.id, courseIds)
      : ({} as Record<string, number>),
    getMyAnnouncements(courseIds),
  ]);

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 sm:py-10">
      {message && <FormAlert message={message} />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Hi{firstName ? `, ${firstName}` : ""} 👋
          </h1>
          <p className="mt-1 text-muted-foreground">{profile?.university}</p>
        </div>
        <Link
          href="/dashboard/profile"
          className={cn(buttonVariants({ variant: "outline" }), "h-11 px-4")}
        >
          <UserIcon /> My profile
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="grid gap-6">
          {updates.length > 0 && (
            <section aria-labelledby="payments" className="grid gap-3">
              <h2 id="payments" className="font-medium">
                Payments
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {updates.map((p) => (
                  <PaymentCard key={p.id} payment={p} />
                ))}
              </div>
            </section>
          )}

          <section
            aria-labelledby="my-courses"
            className="grid gap-3 rounded-xl border p-4 sm:p-6"
          >
            <h2 id="my-courses" className="font-medium">
              My courses
            </h2>
            {courses.length === 0 ? (
              <div>
                <p className="text-sm text-muted-foreground">
                  {updates.some((u) => u.status === "pending")
                    ? "Your course opens here as soon as we confirm your payment."
                    : "You haven't enrolled in any courses yet."}
                </p>
                <Link
                  href="/courses"
                  className={cn(buttonVariants(), "mt-4 h-11 px-4")}
                >
                  Browse courses
                </Link>
              </div>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {courses.map((c) => (
                  <CourseCard
                    key={c.courseId}
                    course={c}
                    percent={progress[c.courseId] ?? 0}
                  />
                ))}
              </ul>
            )}
            {ended.length > 0 && (
              <div className="grid gap-2 border-t pt-4">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Access ended
                </h3>
                <ul className="grid gap-2">
                  {ended.map((c) => (
                    <li
                      key={c.courseId}
                      data-testid="ended-course"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/50 p-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{c.title}</p>
                        {c.expiresAt && (
                          <p className="text-xs text-muted-foreground">
                            Ended on {formatDate(c.expiresAt)}
                          </p>
                        )}
                      </div>
                      <Link
                        href={enrollPath(c.slug)}
                        className={cn(
                          buttonVariants({ variant: "outline" }),
                          "h-11 px-4",
                        )}
                      >
                        Renew
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        <section aria-labelledby="announcements" className="grid gap-3">
          <h2 id="announcements" className="font-medium">
            Announcements
          </h2>
          <AnnouncementList items={announcements} />
        </section>
      </div>
    </section>
  );
}

function CourseCard({
  course,
  percent,
}: {
  course: DashboardCourse;
  percent: number;
}) {
  const left = course.expiresAt ? daysLeft(course.expiresAt) : null;
  const soon = left !== null && left <= EXPIRY_WARNING_DAYS;
  return (
    <li
      className="flex flex-col gap-3 rounded-lg border p-4"
      data-testid="my-course"
    >
      <div className="grid gap-1">
        <p className="font-medium">{course.title}</p>
        {course.expiresAt && (
          <p
            className={cn(
              "inline-flex items-center gap-1 text-xs",
              soon
                ? "font-medium text-amber-700 dark:text-amber-400"
                : "text-muted-foreground",
            )}
            data-testid="expiry"
          >
            {soon && <ClockIcon className="size-3.5" />}
            {soon
              ? `Access ends in ${left} ${left === 1 ? "day" : "days"} (${formatDate(course.expiresAt)})`
              : `Access until ${formatDate(course.expiresAt)}`}
          </p>
        )}
      </div>
      <ProgressSummary progress={{ percent }} />
      <Link
        href={coursePlayerPath(course.slug)}
        className={cn(buttonVariants(), "mt-auto h-11")}
      >
        {percent > 0 ? "Continue" : "Start course"}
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
        "grid gap-4 rounded-xl border p-5",
        rejected && "border-destructive/40",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{payment.course.title}</p>
          <p className="text-xs text-muted-foreground">
            Reference{" "}
            <span className="font-mono font-medium text-foreground">
              {payment.reference_code}
            </span>{" "}
            · {formatLkr(payment.amount_lkr)}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
            rejected
              ? "bg-destructive/10 text-destructive"
              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
          )}
        >
          {rejected ? "Not accepted" : "Checking"}
        </span>
      </div>

      {rejected ? (
        <>
          <div className="flex gap-2 rounded-lg bg-destructive/5 p-3 text-sm">
            <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p>
              <span className="font-medium">Reason: </span>
              <span data-testid="reject-reason">{payment.reject_reason}</span>
            </p>
          </div>
          <Link
            href={enrollPath(payment.course.slug)}
            className={cn(buttonVariants(), "h-11")}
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
    <Suspense>
      <DashboardContent {...props} />
    </Suspense>
  );
}
