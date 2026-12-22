"use client";

import { CheckIcon, Loader2Icon } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setCoursePrice, type AdminFormState } from "@/lib/admin/actions";

/** Inline price edit on the admin course list (whole rupees, 0 = free). */
export function PriceEditor({
  courseId,
  courseTitle,
  price,
}: {
  courseId: string;
  courseTitle: string;
  price: number;
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    setCoursePrice,
    {},
  );
  const value = state.values?.priceLkr ?? String(price);
  const inputId = `price-${courseId}`;
  const statusId = `price-status-${courseId}`;

  return (
    <form action={action} className="grid gap-1" noValidate>
      <input type="hidden" name="courseId" value={courseId} />
      <div className="flex items-center gap-2">
        <label htmlFor={inputId} className="text-sm text-muted-foreground">
          Rs.
          <span className="sr-only"> price for {courseTitle}</span>
        </label>
        <Input
          // React resets forms after an action: key by the saved value so the
          // box shows it (or the rejected input) afterwards.
          key={value}
          id={inputId}
          name="priceLkr"
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          defaultValue={value}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={statusId}
          className="h-11 w-28 sm:h-9"
        />
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={pending}
          className="h-11 px-3 sm:h-9"
        >
          {pending ? <Loader2Icon className="animate-spin" /> : "Save"}
        </Button>
      </div>
      <p id={statusId} role="status" className="min-h-4 text-xs">
        {state.error ? (
          <span className="font-medium text-danger">{state.error}</span>
        ) : state.message ? (
          <span className="inline-flex items-center gap-1 font-medium text-success">
            <CheckIcon aria-hidden className="size-3.5" />
            Price saved
          </span>
        ) : (
          <span className="text-muted-foreground">0 = free</span>
        )}
      </p>
    </form>
  );
}
