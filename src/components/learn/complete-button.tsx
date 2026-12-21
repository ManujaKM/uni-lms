"use client";

import { ArrowRightIcon, CheckCircle2Icon, Loader2Icon } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { setLessonComplete, type ProgressState } from "@/lib/learn/actions";

export function CompleteButton({
  lessonId,
  completed,
  nextHref,
}: {
  lessonId: string;
  completed: boolean;
  /** The next lesson, for "Complete and continue". */
  nextHref?: string;
}) {
  const [state, action, pending] = useActionState<ProgressState, FormData>(
    setLessonComplete,
    {},
  );

  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input
        type="hidden"
        name="completed"
        value={completed ? "false" : "true"}
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        {completed ? (
          <Button type="submit" variant="secondary" disabled={pending}>
            {pending ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <CheckCircle2Icon className="text-success" />
            )}
            Completed · mark as not done
          </Button>
        ) : (
          <>
            <Button
              type="submit"
              name="next"
              value=""
              variant={nextHref ? "secondary" : "default"}
              disabled={pending}
            >
              {pending ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <CheckCircle2Icon />
              )}
              Mark as complete
            </Button>
            {nextHref && (
              <Button
                type="submit"
                name="next"
                value={nextHref}
                disabled={pending}
              >
                Complete and continue
                <ArrowRightIcon />
              </Button>
            )}
          </>
        )}
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
