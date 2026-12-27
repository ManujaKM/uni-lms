import { CalendarIcon, ClockIcon } from "lucide-react";
import Link from "next/link";

import { CourseCover } from "@/components/courses/course-cover";
import { buttonVariants } from "@/components/ui/button";
import { courseCodeLine, formatDate } from "@/lib/courses/format";
import { coursePlayerPath } from "@/lib/courses/paths";
import type { DashboardItem } from "@/lib/dashboard/courses";
import { cn } from "@/lib/utils";

/** Warn when access ends within two weeks. */
const EXPIRY_WARNING_DAYS = 14;

/** Equal-height cards: 3 columns on desktop, 2 on tablet, 1 on phones. */
export function StudentCourseCards({ items }: { items: DashboardItem[] }) {
  return (
    <ul className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((c) => (
        <StudentCourseCard key={c.courseId} course={c} />
      ))}
    </ul>
  );
}

/**
 * Same structure in every card: subject cover, code line, title (2 lines max),
 * spacer, progress, access date, then lessons text and the button.
 */
function StudentCourseCard({ course }: { course: DashboardItem }) {
  const left = course.daysLeft;
  const soon = left !== null && left <= EXPIRY_WARNING_DAYS;
  const action =
    course.percent >= 100 ? "Review" : course.done > 0 ? "Continue" : "Start";
  const codeLine = courseCodeLine(course);
  return (
    <li
      className="flex h-full flex-col gap-4 overflow-hidden rounded-card border bg-surface p-4 shadow-card"
      data-testid="my-course"
    >
      <CourseCover
        course={course}
        size="compact"
        showCode={false}
        className="-mx-4 -mt-4 h-24"
      />
      <span
        className="text-sm font-medium text-muted-foreground"
        data-testid="course-code"
      >
        {codeLine || "\u00a0"}
      </span>
      <p
        className="line-clamp-2 font-heading leading-snug font-semibold text-foreground"
        title={course.title}
      >
        {course.title}
      </p>
      <div className="flex-1" />
      <div className="grid gap-2">
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium text-foreground">
            <span data-testid="progress-percent">{course.percent}%</span>
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`${course.title} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={course.percent}
          className="h-1.5 overflow-hidden rounded-full bg-primary-soft"
        >
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${course.percent}%` }}
          />
        </div>
        {course.expiresAt && (
          <p
            className={cn(
              "inline-flex items-center gap-1 text-sm",
              soon ? "font-medium text-warning" : "text-muted-foreground",
            )}
            data-testid="expiry"
          >
            {soon ? (
              <ClockIcon aria-hidden className="size-3.5" />
            ) : (
              <CalendarIcon aria-hidden className="size-3.5" />
            )}
            {soon
              ? `Access ends in ${left} ${left === 1 ? "day" : "days"}`
              : `Access until ${formatDate(course.expiresAt)}`}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">
          {course.done} of {course.lessons}{" "}
          {course.lessons === 1 ? "lesson" : "lessons"}
        </span>
        <Link
          href={coursePlayerPath(course.slug)}
          className={cn(
            buttonVariants({
              variant: action === "Review" ? "secondary" : "default",
              size: "sm",
            }),
            "h-11 w-28 sm:h-9",
          )}
        >
          {action}
          <span className="sr-only"> {course.title}</span>
        </Link>
      </div>
    </li>
  );
}
