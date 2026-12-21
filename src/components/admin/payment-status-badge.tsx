import { PAYMENT_STATUS_LABEL } from "@/lib/payments/constants";
import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types";

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        status === "pending" &&
          "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
        status === "approved" &&
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
        status === "rejected" && "bg-destructive/10 text-destructive",
      )}
    >
      {PAYMENT_STATUS_LABEL[status]}
    </span>
  );
}
