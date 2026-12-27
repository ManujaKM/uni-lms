"use client";

import { CheckIcon, Loader2Icon, XIcon } from "lucide-react";
import { useActionState, useState } from "react";

import { FieldError, FormAlert } from "@/components/auth/form-parts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { AdminFormState } from "@/lib/admin/actions";
import { REJECT_REASONS } from "@/lib/payments/constants";
import { approvePayment, rejectPayment } from "@/lib/payments/actions";
import { cn } from "@/lib/utils";

export function PaymentReviewActions({
  paymentId,
  confirmText,
}: {
  paymentId: string;
  /** e.g. "Approve DSA-10023 and open the course for Nimal for 6 months?" */
  confirmText: string;
}) {
  const [approveState, approve, approving] = useActionState<
    AdminFormState,
    FormData
  >(approvePayment, {});
  const [rejectState, reject, rejecting] = useActionState<
    AdminFormState,
    FormData
  >(rejectPayment, {});
  const [reason, setReason] = useState(rejectState.values?.reason ?? "");
  const [showReject, setShowReject] = useState(false);
  // UI-only safety check: the server action does its own checks.
  const [found, setFound] = useState(false);
  const busy = approving || rejecting;
  const fe = rejectState.fieldErrors;

  return (
    <div className="grid gap-4">
      <FormAlert error={approveState.error ?? rejectState.error} />

      <label
        className={cn(
          "flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
          found ? "border-success/40 bg-success-soft" : "bg-surface",
        )}
      >
        <input
          type="checkbox"
          checked={found}
          onChange={(e) => setFound(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-success"
        />
        <span className="grid gap-0.5">
          <span className="font-medium text-foreground">
            I found this deposit in our bank account
          </span>
          <span className="text-xs text-muted-foreground">
            Same amount and reference as the slip.
          </span>
        </span>
      </label>

      <form
        action={approve}
        onSubmit={(e) => {
          if (!window.confirm(confirmText)) e.preventDefault();
        }}
        className="grid gap-2 sm:grid-cols-2"
      >
        <input type="hidden" name="paymentId" value={paymentId} />
        <Button
          type="submit"
          disabled={busy || !found}
          className="bg-success text-white hover:bg-success/90"
        >
          {approving ? <Loader2Icon className="animate-spin" /> : <CheckIcon />}
          Approve
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          aria-expanded={showReject}
          aria-controls="reject-form"
          onClick={() => setShowReject((v) => !v)}
          className="text-danger"
        >
          <XIcon /> Reject
        </Button>
      </form>

      {showReject && (
        <form
          id="reject-form"
          action={reject}
          className="grid gap-3 rounded-lg border border-danger/30 bg-surface p-4"
        >
          <input type="hidden" name="paymentId" value={paymentId} />
          {/* Submitted from state so the choice survives a failed submit. */}
          <input type="hidden" name="reason" value={reason} />
          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-medium">
              Why? The student sees this.
            </legend>
            {[...REJECT_REASONS, "other" as const].map((r) => (
              <label
                key={r}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm",
                  reason === r && "border-danger bg-danger-soft",
                )}
              >
                <input
                  type="radio"
                  name="reasonChoice"
                  value={r}
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="size-4 shrink-0 accent-destructive"
                />
                {r === "other" ? "Other reason (type it below)" : r}
              </label>
            ))}
            <FieldError id="reason-error" errors={fe?.reason} />
          </fieldset>
          {reason === "other" && (
            <div className="grid gap-1">
              <label htmlFor="otherReason" className="text-sm font-medium">
                Reason
              </label>
              <Textarea
                id="otherReason"
                name="otherReason"
                rows={3}
                maxLength={300}
                defaultValue={rejectState.values?.otherReason ?? ""}
                className="text-base md:text-sm"
                aria-invalid={fe?.otherReason ? true : undefined}
              />
              <FieldError id="otherReason-error" errors={fe?.otherReason} />
            </div>
          )}
          <Button type="submit" variant="destructive" disabled={busy}>
            {rejecting && <Loader2Icon className="animate-spin" />}
            Reject payment
          </Button>
        </form>
      )}
    </div>
  );
}
