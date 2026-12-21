import { ArrowLeftIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FormAlert } from "@/components/auth/form-parts";
import { CopyButton } from "@/components/payments/copy-button";
import { SlipForm } from "@/components/payments/slip-form";
import { StatusSteps } from "@/components/payments/status-steps";
import { buttonVariants } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";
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
          className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          <TriangleAlertIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div className="grid gap-1">
            <p className="font-medium">Your last slip was not accepted</p>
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
      <div>
        <p className="text-sm text-muted-foreground">Amount to deposit</p>
        <p
          className="text-3xl font-semibold tracking-tight"
          data-testid="amount"
        >
          {formatLkr(amount)}
        </p>
        <p className="text-xs text-muted-foreground">
          Deposit this exact amount. It gives you {ACCESS_MONTHS} months of
          access.
        </p>
      </div>

      <dl className="grid gap-3 rounded-lg border p-4 text-sm">
        <Row label="Bank">{bank.bankName}</Row>
        <Row label="Branch">{bank.branch}</Row>
        <Row label="Account name">{bank.accountName}</Row>
        <div className="grid gap-1">
          <dt className="text-muted-foreground">Account number</dt>
          <dd className="flex items-center justify-between gap-3">
            <span
              className="font-mono text-lg font-semibold tracking-wide"
              data-testid="account-number"
            >
              {bank.accountNumber}
            </span>
            <CopyButton value={bank.accountNumber} label="account number" />
          </dd>
        </div>
      </dl>

      <div className="grid gap-2 rounded-lg border-2 border-primary/40 bg-primary/5 p-4">
        <p className="text-sm font-medium">Your reference</p>
        <div className="flex items-center justify-between gap-3">
          <span
            className="font-mono text-2xl font-bold tracking-wider"
            data-testid="reference"
          >
            {reference}
          </span>
          <CopyButton value={reference} label="reference" />
        </div>
        <p className="text-sm">
          <strong>Write this reference on the deposit slip.</strong> For an
          online transfer, put it in the remarks or description.
        </p>
      </div>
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
        <FormAlert message="Thank you! We received your deposit slip." />
      )}
      <div className="grid gap-5 rounded-xl border p-5">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Reference</dt>
            <dd className="font-mono font-semibold" data-testid="reference">
              {payment.reference_code}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Course fee</dt>
            <dd className="font-semibold">{formatLkr(payment.amount_lkr)}</dd>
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
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/dashboard"
          className={cn(buttonVariants(), "h-11 text-base")}
        >
          Go to my dashboard
        </Link>
        <a
          href={whatsappLink(
            `Hi! I uploaded my slip for ${course.title} (reference ${payment.reference_code}).`,
          )}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-11 text-base",
          )}
        >
          Ask on WhatsApp
        </a>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Uploaded the wrong slip?{" "}
        <Link
          href={`${enrollPath(course.slug)}?replace=1`}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Upload it again
        </Link>
      </p>
    </PageShell>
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
    <section className="mx-auto grid w-full max-w-2xl gap-5 px-4 py-6 sm:py-10">
      <Link
        href={`/courses/${course.slug}`}
        className="inline-flex min-h-11 items-center gap-1 justify-self-start text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Back to course
      </Link>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {course.university} · {yearLabel(course.year)} ·{" "}
          {semesterLabel(course.semester)}
        </p>
      </div>
      {children}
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
      className="grid gap-4 rounded-xl border p-4 sm:p-6"
    >
      <h2
        id={`step-${number}`}
        className="flex items-center gap-3 text-lg font-semibold"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">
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
    <div className="grid gap-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-3 rounded-xl border bg-muted/40 p-4 text-sm">
      <InfoIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
      <span>{children}</span>
    </p>
  );
}

function EnrollSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-5 px-4 py-10">
      <div className="h-8 w-2/3 animate-pulse rounded-lg bg-muted" />
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
      <div className="h-96 animate-pulse rounded-xl bg-muted" />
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
