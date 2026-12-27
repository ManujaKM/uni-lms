"use client";

import { ArrowRightIcon, CheckCircle2Icon, Loader2Icon } from "lucide-react";
import { useActionState } from "react";
import { toast } from "sonner";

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
    async (prev, formData) => {
      const marking = formData.get("completed") === "true";
      // "Complete and continue" redirects, so say it before the action runs.
      if (marking && formData.get("next")) {
        toast.success("Lesson marked complete", { id: "lesson-progress" });
      }
      const result: ProgressState =
        (await setLessonComplete(prev, formData)) ?? {};
      if (result.error) {
        toast.error(result.error, { id: "lesson-progress" });
      } else {
        toast.success(
          marking ? "Lesson marked complete" : "Marked as not done",
          { id: "lesson-progress" },
        );
      }
      return result;
    },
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
