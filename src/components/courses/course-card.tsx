import Link from "next/link";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import {
  excerpt,
  formatLkr,
  semesterLabel,
  yearLabel,
} from "@/lib/courses/format";
import type { Course } from "@/types";

export function CourseCard({
  course,
  priority,
}: {
  course: Course;
  priority?: boolean;
}) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <CourseThumbnail course={course} priority={priority} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium text-muted-foreground">
          {course.university} · {yearLabel(course.year)} ·{" "}
          {semesterLabel(course.semester)}
        </p>
        <h3 className="font-heading leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">
          {course.title}
        </h3>
        {course.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {excerpt(course.description, 140)}
          </p>
        )}
        <p className="mt-auto pt-2 font-semibold">
          {formatLkr(course.price_lkr)}
        </p>
      </div>
    </Link>
  );
}

export function CourseGrid({ courses }: { courses: Course[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course, i) => (
        <li key={course.id} className="flex">
          <div className="flex w-full">
            <CourseCard course={course} priority={i < 2} />
          </div>
        </li>
      ))}
    </ul>
  );
}
