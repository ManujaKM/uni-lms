import { TriangleAlertIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { FormAlert } from "@/components/auth/form-parts";
import { ProgressSummary } from "@/components/learn/lesson-list";
import { StatusSteps } from "@/components/payments/status-steps";
import { buttonVariants } from "@/components/ui/button";
import { getProfile } from "@/lib/auth/session";
import { formatDate, formatDateTime, formatLkr } from "@/lib/courses/format";
import { coursePlayerPath, enrollPath } from "@/lib/courses/paths";
import { getCourseProgress } from "@/lib/learn/queries";
import {
  getMyCoursesAndPayments,
  type DashboardPayment,
} from "@/lib/payments/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const MESSAGES: Record<string, string> = {
  "password-updated": "Your password was updated.",
};

async function DashboardContent({ searchParams }: PageProps<"/dashboard">) {
  const [profile, params] = await Promise.all([getProfile(), searchParams]);
  const message =
    typeof params.message === "string" ? MESSAGES[params.message] : undefined;
  const firstName = profile?.full_name?.split(" ")[0];
  const { courses, updates } = profile
    ? await getMyCoursesAndPayments(profile.id)
    : { courses: [], updates: [] };
  const progress = profile
    ? await getCourseProgress(
        profile.id,
        courses.map((c) => c.courseId),
      )
    : {};

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6">
      {message && <FormAlert message={message} />}
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Hi{firstName ? `, ${firstName}` : ""} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">{profile?.university}</p>
      </div>

      {updates.length > 0 && (
        <div className="grid gap-3">
          <h2 className="font-medium">Payments</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {updates.map((p) => (
              <PaymentCard key={p.id} payment={p} />
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border p-6">
        <h2 className="font-medium">My courses</h2>
        {courses.length === 0 ? (
          <>
            <p className="mt-1 text-sm text-muted-foreground">
              {updates.some((u) => u.status === "pending")
                ? "Your course opens here as soon as we confirm your payment."
                : "You haven't enrolled in any courses yet."}
            </p>
            <Link
              href="/courses"
              className={`${buttonVariants()} mt-4 h-11 px-4`}
            >
              Browse courses
            </Link>
          </>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {courses.map((c) => (
              <li
                key={c.slug}
                className="flex flex-col gap-3 rounded-lg border p-4"
                data-testid="my-course"
              >
                <div>
                  <p className="font-medium">{c.title}</p>
                  {c.expiresAt && (
                    <p className="text-xs text-muted-foreground">
                      Access until {formatDate(c.expiresAt)}
                    </p>
                  )}
                </div>
                <ProgressSummary
                  progress={{ percent: progress[c.courseId] ?? 0 }}
                />
                <Link
                  href={coursePlayerPath(c.slug)}
                  className={cn(buttonVariants(), "h-11")}
                >
                  {(progress[c.courseId] ?? 0) > 0
                    ? "Continue"
                    : "Start course"}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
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
