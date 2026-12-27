import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { FormAlert } from "@/components/auth/form-parts";
import { ReceiptIcon } from "lucide-react";

import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/ui/status-pill";
import { PAYMENT_STATUS_LABEL } from "@/lib/payments/constants";
import { buttonVariants } from "@/components/ui/button";
import { formatDateTime, formatLkr } from "@/lib/courses/format";
import {
  PAYMENT_STATUS_FILTERS,
  type PaymentStatusFilter,
} from "@/lib/payments/constants";
import {
  getAdminPayments,
  getPaymentCounts,
  type AdminPaymentRow,
} from "@/lib/payments/queries";
import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types";

export const metadata: Metadata = { title: "Payments · Admin" };

const FILTER_LABEL: Record<PaymentStatusFilter, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  all: "All",
};

const REVIEWED: Record<string, string> = {
  approved: "Payment approved. The course is now open for the student.",
  rejected: "Payment rejected. The student sees the reason on their dashboard.",
};

function isFilter(v: unknown): v is PaymentStatusFilter {
  return (PAYMENT_STATUS_FILTERS as readonly unknown[]).includes(v);
}

async function PaymentsContent({ searchParams }: PageProps<"/admin/payments">) {
  const query = await searchParams;
  const filter = isFilter(query.status) ? query.status : "pending";
  const notice =
    typeof query.reviewed === "string" ? REVIEWED[query.reviewed] : undefined;
  const [rows, counts] = await Promise.all([
    getAdminPayments(filter),
    getPaymentCounts(),
  ]);

  return (
    <div className="grid gap-4">
      {notice && <FormAlert message={notice} />}
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {PAYMENT_STATUS_FILTERS.map((f) => (
          <Link
            key={f}
            href={
              f === "pending"
                ? "/admin/payments"
                : `/admin/payments?status=${f}`
            }
            aria-current={f === filter ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
              f === filter
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-surface text-foreground hover:border-primary/40",
            )}
          >
            {FILTER_LABEL[f]}
            <span
              className={cn(
                "rounded-full px-1.5 text-xs",
                f === filter ? "bg-primary-foreground/20" : "bg-muted",
              )}
            >
              {counts[f]}
            </span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState
          headingLevel={2}
          icon={ReceiptIcon}
          title={
            filter === "pending" ? "All caught up" : "No payments here yet"
          }
          description={
            filter === "pending"
              ? "No slips waiting for review. 🎉"
              : "Payments show up here once students upload slips."
          }
        />
      ) : (
        <>
          {/* Phones: cards */}
          <ul className="grid gap-3 md:hidden">
            {rows.map((p) => (
              <li
                key={p.id}
                className="grid gap-3 rounded-card border bg-surface p-4 shadow-card"
                data-testid="payment-row"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {p.student?.full_name ?? "Unknown student"}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {p.course?.title}
                    </p>
                  </div>
                  <StatusPill
                    status={p.status}
                    label={PAYMENT_STATUS_LABEL[p.status]}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-mono">{p.reference_code}</span>
                  <Amount row={p} />
                </div>
                <ReviewLink
                  id={p.id}
                  status={p.status}
                  reference={p.reference_code}
                />
              </li>
            ))}
          </ul>

          {/* Tablets and up: table */}
          <div className="hidden overflow-x-auto rounded-card border bg-surface shadow-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-background text-left text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((p) => (
                  <tr
                    key={p.id}
                    data-testid="payment-row"
                    className="transition-colors hover:bg-background"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {p.student?.full_name ?? "Unknown student"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.student?.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3">{p.course?.title}</td>
                    <td className="px-4 py-3 font-mono">{p.reference_code}</td>
                    <td className="px-4 py-3 text-right">
                      <Amount row={p} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill
                        status={p.status}
                        label={PAYMENT_STATUS_LABEL[p.status]}
                      />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDateTime(p.submitted_at ?? p.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <ReviewLink
                        id={p.id}
                        status={p.status}
                        reference={p.reference_code}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Amount({ row }: { row: AdminPaymentRow }) {
  const entered = row.deposited_amount_lkr;
  const mismatch = entered !== null && entered !== row.amount_lkr;
  return (
    <span className="inline-grid justify-items-end">
      <span className="font-medium">{formatLkr(row.amount_lkr)}</span>
      {mismatch && (
        <span className="text-xs font-medium text-danger">
          Slip: {formatLkr(entered)}
        </span>
      )}
    </span>
  );
}

function ReviewLink({
  id,
  status,
  reference,
}: {
  id: string;
  status: PaymentStatus;
  reference: string;
}) {
  return (
    <Link
      href={`/admin/payments/${id}`}
      aria-label={`${status === "pending" ? "Review" : "View"} payment ${reference}`}
      className={cn(
        buttonVariants({
          variant: status === "pending" ? "default" : "secondary",
        }),
        "px-4 md:h-9",
      )}
    >
      {status === "pending" ? "Review" : "View"}
    </Link>
  );
}

export default function AdminPaymentsPage(props: PageProps<"/admin/payments">) {
  return (
    <div className="grid gap-6 pt-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Payments
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Check each slip against the bank account, then approve or reject it.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-64 rounded-card" />}>
        <PaymentsContent {...props} />
      </Suspense>
    </div>
  );
}
