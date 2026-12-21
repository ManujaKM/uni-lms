import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";

export type PillStatus = "pending" | "approved" | "rejected";

const STYLES: Record<
  PillStatus,
  { label: string; className: string; Icon: typeof Clock3 }
> = {
  pending: {
    label: "Pending review",
    className: "bg-warning-soft text-warning",
    Icon: Clock3,
  },
  approved: {
    label: "Approved",
    className: "bg-success-soft text-success",
    Icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    className: "bg-danger-soft text-danger",
    Icon: XCircle,
  },
};

/** Payment / review status, always with an icon and text (not colour alone). */
export function StatusPill({
  status,
  label,
  className,
}: {
  status: PillStatus;
  /** Override the default text, e.g. "Pending". */
  label?: string;
  className?: string;
}) {
  const { label: defaultLabel, className: tone, Icon } = STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap",
        tone,
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {label ?? defaultLabel}
    </span>
  );
}
