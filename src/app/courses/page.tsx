import { MessageCircle, SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  CourseGrid,
  CourseGridSkeleton,
} from "@/components/courses/course-card";
import { CourseFilters } from "@/components/courses/course-filters";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { brand, whatsappLink } from "@/config/brand";
import { UNIVERSITIES } from "@/lib/auth/constants";
import {
  getCourseStats,
  getPublishedCourses,
  type CourseFilters as Filters,
} from "@/lib/courses/queries";
import type { Course } from "@/types";

export const metadata: Metadata = {
  title: "Courses",
  description: `Browse ${brand.name} courses by university, year and semester. Video lessons, notes and live revision classes for university students in Sri Lanka.`,
  alternates: { canonical: "/courses" },
};

type PageFilters = Filters & { q?: string };

function parseFilters(
  params: Record<string, string | string[] | undefined>,
): PageFilters {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const university = one(params.university);
  // ?term=1-2 (year-semester) comes from the home page "Find your module" box.
  const term = one(params.term)?.match(/^([1-4])-([12])$/);
  const year = Number(term ? term[1] : one(params.year));
  const semester = Number(term ? term[2] : one(params.semester));
  const q = one(params.q)?.trim().slice(0, 60);
  return {
    university: (UNIVERSITIES as readonly string[]).includes(university ?? "")
      ? university
      : undefined,
    year: Number.isInteger(year) && year >= 1 && year <= 4 ? year : undefined,
    semester: semester === 1 || semester === 2 ? semester : undefined,
    q: q || undefined,
  };
}

/**
 * Search within the (cached) results: title, module code ("SCS1302", also
 * typed as "scs 1302"), short code, description.
 */
function matches(course: Course, q: string) {
  const words = q
    .toLowerCase()
    // "SCS 1302" -> "scs1302", so a code typed with a space still matches.
    .replace(/\b([a-z]{2,5})\s+(\d{3,5})\b/g, "$1$2")
    .split(/\s+/)
    .filter(Boolean);
  const text =
    `${course.title} ${course.code ?? ""} ${course.short_code ?? ""} ${course.description ?? ""}`.toLowerCase();
  return words.every((w) => text.includes(w));
}

async function CourseResults({ searchParams }: PageProps<"/courses">) {
  const { q, ...filters } = parseFilters(await searchParams);
  const all = await getPublishedCourses(filters);
  const courses = q ? all.filter((c) => matches(c, q)) : all;
  const stats = await getCourseStats(courses.map((c) => c.id));
  const key = `${filters.university ?? ""}|${filters.year ?? ""}|${filters.semester ?? ""}|${q ?? ""}`;

  return (
    <>
      {/* Keyed so the fields reset when filters change (e.g. "Clear filters"). */}
      <CourseFilters key={key} {...filters} q={q} />
      <p
        className="mt-8 mb-4 text-[15px] font-medium text-muted-foreground"
        aria-live="polite"
      >
        {courses.length} {courses.length === 1 ? "course" : "courses"} found
      </p>
      {courses.length > 0 ? (
        <CourseGrid courses={courses} stats={stats} headingLevel="h2" />
      ) : (
        <EmptyState
          headingLevel={2}
          icon={SearchX}
          title="No courses match these filters yet"
          description="Try another year or semester, or tell us which module you need. We are adding more courses."
          action={
            <>
              <a
                href={whatsappLink(
                  `Hi! I couldn't find my module on ${brand.name}. Can you help?`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants()}
              >
                <MessageCircle aria-hidden />
                Ask us on WhatsApp
              </a>
              <Link
                href="/courses"
                className={buttonVariants({ variant: "secondary" })}
              >
                Show all courses
              </Link>
            </>
          }
        />
      )}
    </>
  );
}

export default function CoursesPage(props: PageProps<"/courses">) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 lg:pt-12 lg:pb-24">
      <div className="mb-8 flex max-w-2xl flex-col gap-3">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">
          Courses
        </p>
        <h1 className="text-title">Find your module</h1>
        <p className="text-lead text-muted-foreground">
          Video lessons, notes and live revision classes for your university,
          year and semester. Try the free preview lessons before you enroll.
        </p>
      </div>
      <Suspense fallback={<ResultsSkeleton />}>
        <CourseResults {...props} />
      </Suspense>
    </section>
  );
}

function ResultsSkeleton() {
  return (
    <div
      className="flex flex-col gap-4"
      role="status"
      aria-label="Loading courses"
    >
      <Skeleton className="h-[106px] rounded-card lg:h-[90px]" />
      <Skeleton className="h-9 w-80 max-w-full rounded-full" />
      <Skeleton className="mt-4 h-5 w-32" />
      <CourseGridSkeleton count={6} />
    </div>
  );
}
