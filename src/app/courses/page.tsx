import type { Metadata } from "next";
import { Suspense } from "react";

import { CourseGrid } from "@/components/courses/course-card";
import { CourseFilters } from "@/components/courses/course-filters";
import { UNIVERSITIES } from "@/lib/auth/constants";
import {
  getPublishedCourses,
  type CourseFilters as Filters,
} from "@/lib/courses/queries";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Courses",
  description: `Browse university tuition courses by university, year and semester. Video lessons, PDF notes and live classes from ${siteConfig.name}.`,
  alternates: { canonical: "/courses" },
};

function parseFilters(
  params: Record<string, string | string[] | undefined>,
): Filters {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const university = one(params.university);
  // ?term=1-2 (year-semester) comes from the home page "Find your module" box.
  const term = one(params.term)?.match(/^([1-4])-([12])$/);
  const year = Number(term ? term[1] : one(params.year));
  const semester = Number(term ? term[2] : one(params.semester));
  return {
    university: (UNIVERSITIES as readonly string[]).includes(university ?? "")
      ? university
      : undefined,
    year: Number.isInteger(year) && year >= 1 && year <= 4 ? year : undefined,
    semester: semester === 1 || semester === 2 ? semester : undefined,
  };
}

async function CourseResults({ searchParams }: PageProps<"/courses">) {
  const filters = parseFilters(await searchParams);
  const courses = await getPublishedCourses(filters);
  const key = `${filters.university ?? ""}|${filters.year ?? ""}|${filters.semester ?? ""}`;

  return (
    <>
      {/* Keyed so the selects reset when filters change (e.g. "Clear filters"). */}
      <CourseFilters key={key} {...filters} />
      <p className="mt-6 mb-4 text-sm text-muted-foreground" aria-live="polite">
        {courses.length} {courses.length === 1 ? "course" : "courses"} found
      </p>
      {courses.length > 0 ? (
        <CourseGrid courses={courses} />
      ) : (
        <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No courses match these filters yet. Try another year or semester.
        </div>
      )}
    </>
  );
}

export default function CoursesPage(props: PageProps<"/courses">) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Courses
      </h1>
      <p className="mt-1 mb-6 text-muted-foreground">
        Find the modules for your university, year and semester.
      </p>
      <Suspense fallback={<ResultsSkeleton />}>
        <CourseResults {...props} />
      </Suspense>
    </section>
  );
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-6">
      <div className="h-11 animate-pulse rounded-lg bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
