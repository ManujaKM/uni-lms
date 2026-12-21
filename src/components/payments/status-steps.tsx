import { CheckIcon, ClockIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type StepState = "done" | "current" | "failed" | "todo";

/**
 * Slip uploaded → Checking the deposit → Course access opened.
 * "rejected" marks the checking step as failed.
 */
export function StatusSteps({
  status,
  uploadedAt,
}: {
  status: "pending" | "rejected" | "approved";
  uploadedAt?: string;
}) {
  const steps: { label: string; detail?: string; state: StepState }[] = [
    { label: "Slip uploaded", detail: uploadedAt, state: "done" },
    {
      label: "Checking the deposit",
      detail:
        status === "pending"
          ? "We match your slip with our bank account, usually within 24 hours."
          : status === "rejected"
            ? "We could not confirm this slip."
            : undefined,
      state:
        status === "pending"
          ? "current"
          : status === "rejected"
            ? "failed"
            : "done",
    },
    {
      label: "Course access opened",
      state: status === "approved" ? "done" : "todo",
    },
  ];

  return (
    <ol className="grid gap-0" aria-label="Payment status">
      {steps.map((step, i) => (
        <li key={step.label} className="relative flex gap-3 pb-5 last:pb-0">
          {i < steps.length - 1 && (
            <span
              aria-hidden
              className={cn(
                "absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5",
                step.state === "done" ? "bg-emerald-600" : "bg-border",
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full border-2",
              step.state === "done" &&
                "border-emerald-600 bg-emerald-600 text-white",
              step.state === "current" &&
                "border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950",
              step.state === "failed" &&
                "border-destructive bg-destructive text-white",
              step.state === "todo" &&
                "border-border bg-background text-muted-foreground",
            )}
          >
            {step.state === "done" && <CheckIcon className="size-4" />}
            {step.state === "current" && <ClockIcon className="size-4" />}
            {step.state === "failed" && <XIcon className="size-4" />}
            {step.state === "todo" && <span className="text-xs">{i + 1}</span>}
          </span>
          <div className="grid gap-0.5 pt-1">
            <p
              className={cn(
                "text-sm font-medium",
                step.state === "todo" && "text-muted-foreground",
              )}
            >
              {step.label}
              <span className="sr-only">
                {
                  {
                    done: " (done)",
                    current: " (in progress)",
                    failed: " (not accepted)",
                    todo: " (not yet)",
                  }[step.state]
                }
              </span>
            </p>
            {step.detail && (
              <p className="text-xs text-muted-foreground">{step.detail}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
