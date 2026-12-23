"use client";

import { Loader2Icon, RocketIcon } from "lucide-react";
import { useActionState, useId } from "react";

import { Button } from "@/components/ui/button";
import { publishReadyCourses, type AdminFormState } from "@/lib/admin/actions";
import { cn } from "@/lib/utils";

/**
 * "Publish all ready" for one semester group. Sends the drafts that look
 * ready (price + at least one lesson); the server checks each one again.
 */
export function PublishReadyButton({
  courseIds,
  groupLabel,
}: {
  courseIds: string[];
  groupLabel: string;
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    publishReadyCourses,
    {},
  );
  const hintId = useId();
  const none = courseIds.length === 0;
  const feedback =
    state.error ??
    state.message ??
    (none ? "Drafts need a price and at least one lesson." : "");

  return (
    <form action={action} className="flex items-center gap-2">
      {courseIds.map((id) => (
        <input key={id} type="hidden" name="courseId" value={id} />
      ))}
      <span
        id={hintId}
        role="status"
        className={cn(
          "text-xs",
          state.error ? "text-danger" : "text-muted-foreground",
          // Until something happens the hint is only for screen readers
          // (and the button's tooltip), to keep the header tidy.
          !state.error && !state.message && "sr-only",
        )}
      >
        {feedback}
      </span>
      <Button
        type="submit"
        variant="secondary"
        size="sm"
        disabled={pending || none}
        aria-describedby={hintId}
        title={
          none ? "Drafts need a price and at least one lesson." : undefined
        }
        className="h-11 sm:h-9"
      >
        {pending ? (
          <Loader2Icon aria-hidden className="animate-spin" />
        ) : (
          <RocketIcon aria-hidden />
        )}
        Publish all ready{none ? "" : ` (${courseIds.length})`}
        <span className="sr-only"> in {groupLabel}</span>
      </Button>
    </form>
  );
}
