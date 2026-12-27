import { ArrowRight, BookOpen, PlayCircle, Radio } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { CourseCover } from "@/components/courses/course-cover";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { enrollPath } from "@/lib/courses/paths";
import {
  courseCodeLine,
  formatLkr,
  semesterLabel,
  yearLabel,
} from "@/lib/courses/format";
import { courseKind } from "@/lib/courses/subject";
import { cn } from "@/lib/utils";
import type { Course, CourseStats } from "@/types";

export type { CourseStats };

/** The course's tint with its symbol, or the thumbnail when it has one. */
export function CourseArt({
  course,
  priority,
  className,
}: {
  course: Pick<
    Course,
    "title" | "short_code" | "code" | "symbol" | "tint" | "thumbnail_url"
  >;
  priority?: boolean;
  className?: string;
}) {
  if (course.thumbnail_url) {
    return (
      <div
        className={cn(
          "relative aspect-[16/8] overflow-hidden bg-muted",
          className,
        )}
      >
        <Image
          src={course.thumbnail_url}
          alt=""
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
          priority={priority}
        />
      </div>
    );
  }
  return (
    <CourseCover course={course} className={cn("aspect-[16/8]", className)} />
  );
}

export function CourseCard({
  course,
  stats,
  priority,
  headingLevel = "h3",
}: {
  course: Course;
  stats?: CourseStats;
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const href = `/courses/${course.slug}`;
  const codeLine = courseCodeLine(course);
  return (
    <article className="group focus-card relative flex w-full card-lift flex-col overflow-hidden rounded-card border bg-card shadow-card motion-safe:active:scale-[0.99]">
      <CourseArt course={course} priority={priority} />
      <div className="absolute top-3 left-3 flex flex-wrap gap-2">
        <Badge
          variant={courseKind(course) === "Crash course" ? "gold" : "outline"}
          className="border-transparent shadow-card"
        >
          {courseKind(course)}
        </Badge>
        {!!stats?.freePreviews && (
          <Badge variant="gold" className="shadow-card">
            <PlayCircle aria-hidden />
            Free preview
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-6">
        {codeLine && (
          <p
            className="text-sm font-semibold tracking-wide text-primary"
            data-testid="course-code"
          >
            {codeLine}
          </p>
        )}
        <p className="text-sm font-medium text-muted-foreground">
          {course.university} · {yearLabel(course.year)} ·{" "}
          {semesterLabel(course.semester)}
        </p>
        <Heading className="text-lg leading-snug font-semibold">
          {/* The title link covers the whole card. */}
          <Link
            href={href}
            data-card-link
            data-focus="none"
            className="after:absolute after:inset-0 after:rounded-card after:content-['']"
          >
            {course.title}
          </Link>
        </Heading>
        {course.description && (
          <p className="line-clamp-1 text-base text-muted-foreground">
            {course.description.split("\n")[0]}
          </p>
        )}
        {stats && (
          <p className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <BookOpen aria-hidden className="size-4" />
              {stats.lessons} {stats.lessons === 1 ? "lesson" : "lessons"}
            </span>
            {stats.live > 0 && (
              <span className="inline-flex items-center gap-2">
                <Radio aria-hidden className="size-4" />
                {stats.live} live {stats.live === 1 ? "class" : "classes"}
              </span>
            )}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-4 border-t pt-4">
          <p className="font-heading text-h3 font-bold text-foreground">
            {formatLkr(course.price_lkr)}
          </p>
          <Link
            href={enrollPath(course.slug)}
            className={cn(
              buttonVariants({ size: "sm" }),
              "relative z-10 h-11 px-4",
            )}
            aria-label={`Enroll in ${course.title}`}
          >
            Enroll
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function CourseGrid({
  courses,
  stats,
  headingLevel,
}: {
  courses: Course[];
  stats?: Record<string, CourseStats>;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course, i) => (
        <li key={course.id} className="flex">
          <CourseCard
            course={course}
            stats={stats?.[course.id]}
            priority={i < 2}
            headingLevel={headingLevel}
          />
        </li>
      ))}
    </ul>
  );
}

export function CourseGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div aria-hidden className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-card border bg-surface">
          <Skeleton className="aspect-[16/8] rounded-none" />
          <div className="flex flex-col gap-4 p-6">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-4 h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
