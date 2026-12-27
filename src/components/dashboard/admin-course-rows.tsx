import { PlusIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { coursePlayerPath } from "@/lib/courses/paths";
import type { DashboardItem } from "@/lib/dashboard/courses";
import { cn } from "@/lib/utils";

/*
 * One aligned row per course. Wide screens (xl): a grid with fixed columns
 * (symbol | code | title | credits | lessons | students | status | actions).
 * Narrower: the same markup stacks into three lines (symbol + title,
 * code · credits · lessons · students, status + actions) using grid areas;
 * the `xl:contents` wrappers dissolve so their children become columns.
 */
const ROW =
  "grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 [grid-template-areas:'sym_title'_'sym_meta'_'foot_foot'] xl:grid-cols-[2.5rem_4rem_minmax(0,1fr)_3rem_6.75rem_3.75rem_4.75rem_7.5rem] xl:gap-x-2.5 xl:items-center xl:[grid-template-areas:'sym_code_title_cred_less_stud_stat_act']";

export function AdminCourseRows({
  core,
  other,
}: {
  core: DashboardItem[];
  other: DashboardItem[];
}) {
  return (
    <div className="pb-2">
      <div
        aria-hidden
        className={cn(
          ROW,
          "hidden px-4 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase xl:grid",
        )}
      >
        <span className="[grid-area:sym]" />
        <span className="[grid-area:code]">Code</span>
        <span className="[grid-area:title]">Title</span>
        <span className="[grid-area:cred]">Credits</span>
        <span className="[grid-area:less]">Lessons</span>
        <span className="[grid-area:stud]">Students</span>
        <span className="[grid-area:stat]">Status</span>
        <span className="text-right [grid-area:act]">Actions</span>
      </div>
      <ul className="divide-y">
        {core.map((c) => (
          <AdminRow key={c.courseId} course={c} />
        ))}
      </ul>
      {other.length > 0 && (
        <>
          <p className="mt-1 border-t px-4 pt-3 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Other subjects
          </p>
          <ul className="divide-y">
            {other.map((c) => (
              <AdminRow key={c.courseId} course={c} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function AdminRow({ course }: { course: DashboardItem }) {
  const edit = `/admin/courses/${course.courseId}`;
  const students = course.students ?? 0;
  const sep = (
    <span aria-hidden className="xl:hidden">
      ·
    </span>
  );
  return (
    <li
      className={cn(
        ROW,
        "gap-y-1 px-4 py-2.5 transition-colors duration-150 hover:bg-primary-soft/40",
      )}
      data-testid="my-course"
    >
      <span
        aria-hidden
        className="flex size-10 items-center justify-center self-start rounded-lg font-heading text-xs font-bold text-primary [grid-area:sym] xl:self-center"
        style={{ backgroundColor: course.tint }}
      >
        {course.symbol}
      </span>

      <p
        className="line-clamp-2 self-center text-sm leading-snug font-semibold text-foreground [grid-area:title]"
        title={course.title}
      >
        {course.title}
      </p>

      <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground [grid-area:meta] xl:contents xl:text-sm">
        {course.code && (
          <>
            <span
              className="font-mono text-[13px] font-medium text-foreground [grid-area:code]"
              data-testid="course-code"
            >
              {course.code}
            </span>
            {sep}
          </>
        )}
        <span className="[grid-area:cred]">
          <span className="sr-only">Credits: </span>
          {course.credits ?? "–"}
          <span aria-hidden className="xl:hidden">
            {" "}
            {course.credits === 1 ? "credit" : "credits"}
          </span>
        </span>
        {sep}
        <span className="[grid-area:less]">
          {course.lessons === 0 ? (
            <Link
              href={edit}
              className="inline-flex min-h-11 items-center gap-1 font-medium whitespace-nowrap text-primary underline-offset-4 hover:underline xl:min-h-0"
            >
              <PlusIcon aria-hidden className="size-3.5" /> Add lessons
              <span className="sr-only"> to {course.title}</span>
            </Link>
          ) : (
            <>
              <span className="sr-only">Lessons: </span>
              {course.lessons}
              <span aria-hidden className="xl:hidden">
                {" "}
                {course.lessons === 1 ? "lesson" : "lessons"}
              </span>
            </>
          )}
        </span>
        {sep}
        <span className="[grid-area:stud]" data-testid="course-students">
          <span className="sr-only">Students: </span>
          {students}
          <span aria-hidden className="xl:hidden">
            {" "}
            {students === 1 ? "student" : "students"}
          </span>
        </span>
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 [grid-area:foot] xl:contents">
        <span className="[grid-area:stat]">
          <Badge
            variant={course.isPublished ? "default" : "neutral"}
            className={cn(
              course.isPublished && "bg-primary text-primary-foreground",
            )}
            data-testid="course-status"
          >
            {course.isPublished ? "Published" : "Draft"}
          </Badge>
        </span>
        <span className="grid grid-cols-[auto_auto] justify-end gap-1.5 [grid-area:act] xl:grid-cols-2">
          <Link
            href={edit}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-11 sm:h-9",
            )}
          >
            Edit
            <span className="sr-only"> {course.title}</span>
          </Link>
          {course.lessons > 0 ? (
            <Link
              href={coursePlayerPath(course.slug)}
              className={cn(buttonVariants({ size: "sm" }), "h-11 sm:h-9")}
            >
              Open<span className="sr-only"> {course.title}</span>
            </Link>
          ) : (
            // Keeps "Edit" in the same place on every row.
            <span aria-hidden className="hidden xl:block" />
          )}
        </span>
      </div>
    </li>
  );
}
