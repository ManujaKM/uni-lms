import {
  ArrowLeftIcon,
  CalendarClockIcon,
  InfoIcon,
  LandmarkIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { TrackEvent } from "@/components/analytics/track-event";
import { FormAlert } from "@/components/auth/form-parts";
import { ToastOnMount } from "@/components/feedback/toast-on-mount";
import { CopyButton } from "@/components/payments/copy-button";
import { SlipForm } from "@/components/payments/slip-form";
import { StatusSteps } from "@/components/payments/status-steps";
import { CourseArt } from "@/components/courses/course-card";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getProfile, isProfileComplete, requireUser } from "@/lib/auth/session";
import {
  formatDateTime,
  formatLkr,
  semesterLabel,
  yearLabel,
} from "@/lib/courses/format";
import { coursePlayerPath, enrollPath } from "@/lib/courses/paths";
import { getCourseBySlug } from "@/lib/courses/queries";
import { getBankDetails, type BankDetails } from "@/lib/payments/bank";
import { ACCESS_MONTHS } from "@/lib/payments/constants";
import { getCheckoutState } from "@/lib/payments/queries";
import { colomboToday } from "@/lib/payments/validation";
import { whatsappLink } from "@/lib/site";
import type { Course, Payment } from "@/types";

export const metadata: Metadata = {
  title: "Enroll",
  robots: { index: false },
};

async function Enroll({
  params,
  searchParams,
}: PageProps<"/enroll/[courseSlug]">) {
  const [{ courseSlug }, query] = await Promise.all([params, searchParams]);
  const here = enrollPath(courseSlug);

  // Signed-out visitors go to /login and come back here afterwards.
  await requireUser(here);
  const profile = await getProfile();
  if (!profile || !isProfileComplete(profile)) {
    redirect(`/complete-profile?next=${encodeURIComponent(here)}`);
  }

  const detail = await getCourseBySlug(courseSlug);
  if (!detail) notFound();
  const { course } = detail;

  const state = await getCheckoutState(course, profile);
  if (state.kind === "enrolled") redirect(coursePlayerPath(course.slug));

  if (state.kind === "slip-received" && query.replace !== "1") {
    return (
      <SlipReceived
        course={course}
        payment={state.payment}
        justSubmitted={query.submitted === "1"}
      />
    );
  }

  const replacing =
    state.kind === "slip-received" ? state.payment : state.pending;
  const reference =
    state.kind === "slip-received"
      ? state.payment.reference_code
      : state.reference;
  const rejected = state.kind === "pay" ? state.rejected : null;
  const bank = getBankDetails();

  return (
    <PageShell course={course} title={`Enroll in ${course.title}`}>
      {rejected && (
        <div
          role="alert"
          className="flex gap-4 rounded-card border border-danger/25 bg-danger-soft p-4 text-sm"
        >
          <TriangleAlertIcon
            aria-hidden
            className="mt-1 size-5 shrink-0 text-danger"
          />
          <div className="grid gap-1">
            <p className="font-semibold text-danger">
              Your last slip was not accepted
            </p>
            <p data-testid="reject-reason">{rejected.reject_reason}</p>
            <p className="text-muted-foreground">
              Please upload a new slip below. Use the same reference.
            </p>
          </div>
        </div>
      )}
      {replacing?.submitted_at && (
        <FormAlert
          message={`You sent a slip on ${formatDateTime(replacing.submitted_at)}. A new upload replaces it and we check the new one.`}
        />
      )}

      {course.price_lkr === 0 ? (
        <Notice>
          This course is free. Message us on{" "}
          <a
            href={whatsappLink(`Hi! I'd like to join ${course.title}.`)}
            className="font-medium underline"
          >
            WhatsApp
          </a>{" "}
          and we&apos;ll open it for you.
        </Notice>
      ) : !bank ? (
        <Notice>
          Bank payments are not open yet. Message us on{" "}
          <a
            href={whatsappLink(`Hi! I'd like to enroll in ${course.title}.`)}
            className="font-medium underline"
          >
            WhatsApp
          </a>{" "}
          to enroll.
        </Notice>
      ) : (
        <>
          <TrackEvent name="enroll_started" props={{ course: course.slug }} />
          <Step number={1} title="Deposit the course fee">
            <DepositDetails
              bank={bank}
              amount={course.price_lkr}
              reference={reference}
            />
          </Step>
          <Step number={2} title="Upload your deposit slip">
            <SlipForm
              courseId={course.id}
              today={colomboToday()}
              expectedAmount={course.price_lkr}
            />
          </Step>
        </>
      )}
    </PageShell>
  );
}

function DepositDetails({
  bank,
  amount,
  reference,
}: {
  bank: BankDetails;
  amount: number;
  reference: string;
}) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid content-start gap-1 rounded-card bg-ink p-6 text-white">
          <p className="text-sm text-white/70">Amount to deposit</p>
          <p className="text-title" data-testid="amount">
            {formatLkr(amount)}
          </p>
          <p className="text-sm text-white/70">
            Deposit this exact amount. It gives you {ACCESS_MONTHS} months of
            access.
          </p>
        </div>

        <div className="grid content-start gap-2 rounded-card border-2 border-primary bg-primary-soft p-6">
          <p className="text-sm font-semibold text-primary">Your reference</p>
          <div className="flex items-center justify-between gap-4">
            <span
              className="font-mono text-h3 font-bold tracking-wider text-foreground"
              data-testid="reference"
            >
              {reference}
            </span>
            <CopyButton value={reference} label="reference" />
          </div>
          <p className="text-sm text-foreground">
            <strong>Write this reference on the deposit slip.</strong> For an
            online transfer, put it in the remarks or description.
          </p>
        </div>
      </div>

      <dl className="grid gap-4 rounded-card border bg-surface p-6 text-sm sm:grid-cols-2">
        <Row label="Bank">{bank.bankName}</Row>
        <Row label="Branch">{bank.branch}</Row>
        <Row label="Account name">{bank.accountName}</Row>
        <div className="grid gap-1 sm:col-span-2 sm:border-t sm:pt-4">
          <dt className="text-muted-foreground">Account number</dt>
          <dd className="flex items-center justify-between gap-4">
            <span
              className="font-mono text-h3 font-semibold tracking-wide text-foreground"
              data-testid="account-number"
            >
              {bank.accountNumber}
            </span>
            <CopyButton value={bank.accountNumber} label="account number" />
          </dd>
        </div>
      </dl>
    </div>
  );
}

function SlipReceived({
  course,
  payment,
  justSubmitted,
}: {
  course: Course;
  payment: Payment;
  justSubmitted: boolean;
}) {
  return (
    <PageShell course={course} title="Slip received">
      {justSubmitted && (
        <ToastOnMount message="Slip submitted" id="slip-submitted" />
      )}
      {justSubmitted && (
        <FormAlert message="Thank you! We received your deposit slip." />
      )}
      <div className="grid gap-6 rounded-card border bg-surface p-6 shadow-card sm:p-6">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="rounded-lg bg-background p-4">
            <dt className="text-muted-foreground">Reference</dt>
            <dd
              className="font-mono text-base font-semibold text-foreground"
              data-testid="reference"
            >
              {payment.reference_code}
            </dd>
          </div>
          <div className="rounded-lg bg-background p-4">
            <dt className="text-muted-foreground">Course fee</dt>
            <dd className="text-base font-semibold text-foreground">
              {formatLkr(payment.amount_lkr)}
            </dd>
          </div>
        </dl>
        <StatusSteps
          status="pending"
          uploadedAt={
            payment.submitted_at
              ? formatDateTime(payment.submitted_at)
              : undefined
          }
        />
        <p className="text-sm text-muted-foreground">
          We open the course as soon as we confirm your deposit. You can check
          the status any time on your dashboard.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
        >
          Go to my dashboard
        </Link>
        <a
          href={whatsappLink(
            `Hi! I uploaded my slip for ${course.title} (reference ${payment.reference_code}).`,
          )}
          className={buttonVariants({ variant: "secondary", size: "lg" })}
        >
          <MessageCircleIcon aria-hidden />
          Ask on WhatsApp
        </a>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Uploaded the wrong slip?{" "}
        <Link
          href={`${enrollPath(course.slug)}?replace=1`}
          className="font-medium text-primary underline underline-offset-4"
        >
          Upload it again
        </Link>
      </p>
    </PageShell>
  );
}

function OrderSummary({ course }: { course: Course }) {
  return (
    <aside
      aria-label="Order summary"
      className="grid content-start gap-4 lg:sticky lg:top-24"
    >
      <div className="overflow-hidden rounded-card border bg-surface shadow-card">
        <CourseArt course={course} className="aspect-[16/7]" />
        <div className="grid gap-4 p-6">
          <div>
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">
              Order summary
            </p>
            <p className="mt-1 font-heading text-lg leading-snug font-semibold text-foreground">
              {course.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {course.university} · {yearLabel(course.year)} ·{" "}
              {semesterLabel(course.semester)}
            </p>
          </div>
          <dl className="grid gap-2 border-t pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Course fee</dt>
              <dd className="font-medium text-foreground">
                {formatLkr(course.price_lkr)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Access</dt>
              <dd className="font-medium text-foreground">
                {ACCESS_MONTHS} months
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t pt-4 text-base">
              <dt className="font-semibold text-foreground">Total</dt>
              <dd className="font-heading font-semibold text-foreground">
                {formatLkr(course.price_lkr)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <ul className="grid gap-4 rounded-card border bg-surface p-6 text-sm text-muted-foreground">
        <li className="flex gap-4">
          <LandmarkIcon aria-hidden className="size-5 shrink-0 text-primary" />
          Pay at any bank branch, ATM or by online transfer.
        </li>
        <li className="flex gap-4">
          <CalendarClockIcon
            aria-hidden
            className="size-5 shrink-0 text-primary"
          />
          We check slips within 24 hours, usually much sooner.
        </li>
        <li className="flex gap-4">
          <ShieldCheckIcon
            aria-hidden
            className="size-5 shrink-0 text-primary"
          />
          Your slip is private and only seen by our team.
        </li>
      </ul>
      <a
        href={whatsappLink(
          `Hi! I have a question about enrolling in ${course.title}.`,
        )}
        className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <MessageCircleIcon aria-hidden className="size-4" />
        Need help? Chat on WhatsApp
      </a>
    </aside>
  );
}

function PageShell({
  course,
  title,
  children,
}: {
  course: Course;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-12">
      <Link
        href={`/courses/${course.slug}`}
        className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden className="size-4" /> Back to course
      </Link>
      <div className="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="grid min-w-0 gap-6">
          <div>
            <h1 className="text-title text-foreground">{title}</h1>
            <p className="mt-2 text-muted-foreground">
              {course.university} · {yearLabel(course.year)} ·{" "}
              {semesterLabel(course.semester)}
            </p>
          </div>
          {children}
        </div>
        <OrderSummary course={course} />
      </div>
    </section>
  );
}

function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`step-${number}`}
      className="grid gap-6 rounded-card border bg-surface p-6 shadow-card sm:p-6"
    >
      <h2
        id={`step-${number}`}
        className="flex items-center gap-4 font-heading text-h3 font-semibold text-foreground"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-base text-primary-foreground">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground">{children}</dd>
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-4 rounded-card border bg-surface p-4 text-sm">
      <InfoIcon aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
      <span>{children}</span>
    </p>
  );
}

function EnrollSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid content-start gap-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-72 rounded-card" />
        <Skeleton className="h-96 rounded-card" />
      </div>
      <Skeleton className="hidden h-96 rounded-card lg:block" />
    </div>
  );
}

export default function EnrollPage(props: PageProps<"/enroll/[courseSlug]">) {
  return (
    <Suspense fallback={<EnrollSkeleton />}>
      <Enroll {...props} />
    </Suspense>
  );
}
