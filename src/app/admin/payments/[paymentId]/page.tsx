import {
  ArrowLeftIcon,
  ExternalLinkIcon,
  TriangleAlertIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PaymentReviewActions } from "@/components/admin/payment-review-actions";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/ui/status-pill";
import { PAYMENT_STATUS_LABEL } from "@/lib/payments/constants";
import { buttonVariants } from "@/components/ui/button";
import { idSchema } from "@/lib/admin/validation";
import { formatDate, formatDateTime, formatLkr } from "@/lib/courses/format";
import { ACCESS_MONTHS, DEPOSIT_METHOD_LABEL } from "@/lib/payments/constants";
import {
  getPaymentForReview,
  type PaymentReview,
} from "@/lib/payments/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Review payment · Admin" };

async function Review({ params }: PageProps<"/admin/payments/[paymentId]">) {
  const { paymentId } = await params;
  const id = idSchema.safeParse(paymentId);
  if (!id.success) notFound();
  const review = await getPaymentForReview(id.data);
  if (!review) notFound();
  const { payment, enrollment, slip } = review;
  const student = payment.student;
  const course = payment.course;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Review payment
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            <span className="font-mono">{payment.reference_code}</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {student?.full_name ?? "Unknown student"} · {course?.title}
          </p>
        </div>
        <StatusPill
          status={payment.status}
          label={PAYMENT_STATUS_LABEL[payment.status]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <SlipPanel slip={slip} reference={payment.reference_code} />

        {/* Review side panel */}
        <aside
          aria-label="Review"
          className="grid content-start gap-5 rounded-card border bg-surface p-4 shadow-lift sm:p-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"
        >
          <Details review={review} />

          {payment.status === "pending" ? (
            <section aria-label="Decision" className="grid gap-2 border-t pt-5">
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Decision
              </h2>
              <p className="text-sm text-muted-foreground">
                Approving opens the course for {ACCESS_MONTHS} months from
                today.
              </p>
              <PaymentReviewActions
                paymentId={payment.id}
                confirmText={`Approve ${payment.reference_code} and open "${course?.title}" for ${student?.full_name ?? "this student"} for ${ACCESS_MONTHS} months?`}
              />
            </section>
          ) : (
            <section
              className="grid gap-1 rounded-lg border bg-background p-4 text-sm"
              aria-label="Decision"
            >
              <p>
                <span className="font-medium">
                  {payment.status === "approved" ? "Approved" : "Rejected"}
                </span>
                {payment.reviewed_at &&
                  ` on ${formatDateTime(payment.reviewed_at)}`}
                {payment.reviewer?.full_name &&
                  ` by ${payment.reviewer.full_name}`}
              </p>
              {payment.reject_reason && (
                <p className="text-muted-foreground">
                  Reason: {payment.reject_reason}
                </p>
              )}
              {payment.status === "approved" && enrollment?.expires_at && (
                <p className="text-muted-foreground">
                  Access until {formatDate(enrollment.expires_at)} (
                  {enrollment.status})
                </p>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function SlipPanel({
  slip,
  reference,
}: {
  slip: PaymentReview["slip"];
  reference: string;
}) {
  if (!slip?.url) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-card border border-dashed bg-surface p-6 text-sm text-muted-foreground">
        {slip
          ? "Could not load the slip. Refresh the page."
          : "No slip uploaded."}
      </div>
    );
  }
  return (
    <section aria-label="Deposit slip" className="grid content-start gap-2">
      <div className="overflow-hidden rounded-card border bg-surface shadow-card">
        {slip.isPdf ? (
          <iframe
            src={slip.url}
            title={`Deposit slip ${reference}`}
            className="h-[70vh] w-full"
          />
        ) : (
          <a
            href={slip.url}
            target="_blank"
            rel="noreferrer"
            title="Open full size"
          >
            <Image
              src={slip.url}
              alt={`Deposit slip ${reference}`}
              width={1200}
              height={1600}
              unoptimized
              className="h-auto max-h-[75vh] w-full object-contain"
              data-testid="slip-image"
            />
          </a>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Private link, expires in {slip.expiresInMinutes} minutes.</span>
        <a
          href={slip.url}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <ExternalLinkIcon aria-hidden /> Open{" "}
          {slip.isPdf ? "PDF" : "full size"}
        </a>
      </div>
    </section>
  );
}

function Details({ review }: { review: PaymentReview }) {
  const { payment } = review;
  const expected = payment.course?.price_lkr ?? payment.amount_lkr;
  const charged = payment.amount_lkr;
  const entered = payment.deposited_amount_lkr;
  const mismatch = entered !== null && entered !== charged;
  const diff = entered !== null ? entered - charged : 0;

  return (
    <dl className="grid gap-3 text-sm">
      <Item label="Student">
        {payment.student?.full_name ?? "Unknown"}
        <span className="block text-xs text-muted-foreground">
          #{payment.student?.student_number} ·{" "}
          {[payment.student?.university, payment.student?.degree_programme]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </Item>
      {payment.student?.phone && (
        <Item label="Phone">
          <a
            href={`tel:${payment.student.phone}`}
            className="text-primary underline underline-offset-4"
          >
            {payment.student.phone}
          </a>
        </Item>
      )}
      <Item label="Course">{payment.course?.title}</Item>

      <div
        data-testid="amount-check"
        data-mismatch={mismatch ? "true" : "false"}
        className={cn(
          "grid grid-cols-2 gap-3 rounded-lg p-3",
          mismatch ? "bg-danger-soft ring-1 ring-danger/40" : "bg-background",
        )}
      >
        <div>
          <dt className="text-xs text-muted-foreground">Expected</dt>
          <dd className="font-semibold">{formatLkr(charged)}</dd>
          {expected !== charged && (
            <dd className="text-xs text-muted-foreground">
              Course price now {formatLkr(expected)}
            </dd>
          )}
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Entered by student</dt>
          <dd className={cn("font-semibold", mismatch && "text-danger")}>
            {entered !== null ? formatLkr(entered) : "—"}
          </dd>
        </div>
        {mismatch && (
          <p className="col-span-2 flex items-center gap-1.5 text-xs font-medium text-danger">
            <TriangleAlertIcon aria-hidden className="size-4" />
            {formatLkr(Math.abs(diff))} {diff < 0 ? "less" : "more"} than the
            course fee
          </p>
        )}
      </div>

      <Item label="Deposit date">
        {payment.deposit_date ? formatDate(payment.deposit_date) : "—"}
      </Item>
      <Item label="Paid by">
        {payment.deposit_method
          ? DEPOSIT_METHOD_LABEL[payment.deposit_method]
          : "—"}
      </Item>
      <Item label="Student's note">
        {payment.student_note ? (
          <span className="whitespace-pre-wrap">{payment.student_note}</span>
        ) : (
          <span className="text-muted-foreground">None</span>
        )}
      </Item>
      <Item label="Submitted">
        {formatDateTime(payment.submitted_at ?? payment.created_at)}
      </Item>
    </dl>
  );
}

function Item({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 font-medium break-words">{children}</dd>
    </div>
  );
}

export default function ReviewPaymentPage(
  props: PageProps<"/admin/payments/[paymentId]">,
) {
  return (
    <div className="grid gap-4 pt-4">
      <Link
        href="/admin/payments"
        className="inline-flex min-h-11 items-center gap-1 justify-self-start text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden className="size-4" /> All payments
      </Link>
      <Suspense fallback={<Skeleton className="h-96 rounded-card" />}>
        <Review {...props} />
      </Suspense>
    </div>
  );
}
