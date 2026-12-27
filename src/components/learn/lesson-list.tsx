import {
  CalendarIcon,
  CheckCircle2Icon,
  FileTextIcon,
  LockIcon,
  PlayCircleIcon,
} from "lucide-react";
import Link from "next/link";

import type { PlayerLesson } from "@/lib/learn/queries";
import { cn } from "@/lib/utils";
import type { LessonType } from "@/types";

const ICONS: Record<LessonType, typeof PlayCircleIcon> = {
  video: PlayCircleIcon,
  pdf: FileTextIcon,
  live: CalendarIcon,
};

export function lessonHref(courseSlug: string, lessonId: string) {
  return `/learn/${courseSlug}/${lessonId}`;
}

/** Progress bar + "3 of 19 lessons done". */
export function ProgressSummary({
  progress,
  compact,
}: {
  progress: { completed?: number; total?: number; percent: number };
  /** Smaller spacing, for the player's course header. */
  compact?: boolean;
}) {
  return (
    <div className={cn("grid", compact ? "gap-2" : "gap-2")}>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-foreground">
          <span data-testid="progress-percent">{progress.percent}%</span>{" "}
          complete
        </span>
        {progress.total !== undefined && (
          <span className="text-sm text-muted-foreground">
            {progress.completed ?? 0} of {progress.total} lessons
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label="Course progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        className="h-2 overflow-hidden rounded-full bg-primary-soft"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${progress.percent}%` }}
        />
      </div>
    </div>
  );
}

/** All sections and lessons; the current lesson is highlighted. */
export function LessonList({
  courseSlug,
  lessons,
  currentId,
}: {
  courseSlug: string;
  lessons: PlayerLesson[];
  currentId: string;
}) {
  const sections: { id: string; title: string; lessons: PlayerLesson[] }[] = [];
  for (const lesson of lessons) {
    const last = sections.at(-1);
    if (last?.id === lesson.sectionId) last.lessons.push(lesson);
    else
      sections.push({
        id: lesson.sectionId,
        title: lesson.sectionTitle,
        lessons: [lesson],
      });
  }

  return (
    <nav aria-label="Course content" className="grid gap-4">
      {sections.map((section, si) => (
        <div key={section.id} className="grid gap-1">
          <h3 className="flex items-baseline gap-2 px-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            <span className="font-heading text-primary">
              {String(si + 1).padStart(2, "0")}
            </span>
            {section.title}
          </h3>
          <ol className="grid gap-1">
            {section.lessons.map((lesson) => {
              const Icon = ICONS[lesson.type];
              const current = lesson.id === currentId;
              const body = (
                <>
                  {lesson.completed ? (
                    <CheckCircle2Icon
                      className="mt-1 size-4 shrink-0 text-success"
                      aria-label="Completed"
                      role="img"
                    />
                  ) : lesson.accessible ? (
                    <Icon
                      className={cn(
                        "mt-1 size-4 shrink-0",
                        current ? "text-primary" : "text-muted-foreground",
                      )}
                      aria-hidden
                    />
                  ) : (
                    <LockIcon
                      className="mt-1 size-4 shrink-0 text-muted-foreground"
                      aria-label="Locked"
                      role="img"
                    />
                  )}
                  <span className="min-w-0 flex-1">{lesson.title}</span>
                  {current && (
                    <span
                      aria-hidden
                      className="shrink-0 rounded-full bg-primary px-2 py-1 text-sm font-semibold text-primary-foreground uppercase"
                    >
                      Now
                    </span>
                  )}
                </>
              );
              const classes = cn(
                "flex min-h-11 items-start gap-2 rounded-lg px-2 py-2 text-sm",
                current && "bg-primary-soft font-medium text-foreground",
                !current &&
                  lesson.accessible &&
                  "text-foreground transition-colors hover:bg-muted",
                !lesson.accessible && "text-muted-foreground",
              );
              return (
                <li key={lesson.id} data-testid="lesson-item">
                  {lesson.accessible ? (
                    <Link
                      href={lessonHref(courseSlug, lesson.id)}
                      aria-current={current ? "page" : undefined}
                      className={classes}
                    >
                      {body}
                    </Link>
                  ) : (
                    <span className={classes}>{body}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </nav>
  );
}
