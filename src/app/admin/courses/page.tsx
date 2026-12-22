import { EyeIcon, EyeOffIcon, PencilIcon, Trash2Icon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ActionButton } from "@/components/admin/action-button";
import { PriceEditor } from "@/components/admin/price-editor";
import { FormAlert } from "@/components/auth/form-parts";
import { buttonVariants } from "@/components/ui/button";
import { deleteCourse, setCoursePublished } from "@/lib/admin/actions";
import { getAdminCourses } from "@/lib/admin/queries";
import { courseCodeLine } from "@/lib/courses/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Courses · Admin",
  robots: { index: false },
};

export default async function AdminCoursesPage({
  searchParams,
}: PageProps<"/admin/courses">) {
  const [courses, params] = await Promise.all([
    getAdminCourses(),
    searchParams,
  ]);

  return (
    <div className="grid gap-6 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Courses
        </h1>
        <Link
          href="/admin/courses/new"
          className={cn(buttonVariants(), "h-11 px-4")}
        >
          New course
        </Link>
      </div>

      {params.deleted === "1" && <FormAlert message="Course deleted." />}

      {courses.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No courses yet. Create your first one.
        </div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {courses.map((course) => (
            <li
              key={course.id}
              className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
              data-testid="admin-course-row"
            >
              <div className="min-w-0">
                {courseCodeLine(course) && (
                  <p className="text-xs font-semibold tracking-wide text-primary">
                    {courseCodeLine(course)}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {course.title}
                  </Link>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      course.is_published
                        ? "bg-success-soft text-success"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {course.is_published ? "Published" : "Draft"}
                  </span>
                  {course.is_featured && (
                    <span className="rounded-full bg-gold-soft px-2 py-0.5 text-xs font-medium text-gold-foreground">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {course.university} · Y{course.year} S{course.semester} ·{" "}
                  {course.lessonCount} lessons · {course.enrollmentCount}{" "}
                  enrolled
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-start gap-x-4 gap-y-2">
                <PriceEditor
                  courseId={course.id}
                  courseTitle={course.title}
                  price={course.price_lkr}
                />
                <div className="flex items-start gap-2">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "h-9",
                    )}
                  >
                    <PencilIcon /> Edit
                  </Link>
                  <ActionButton
                    action={setCoursePublished}
                    fields={{
                      courseId: course.id,
                      publish: String(!course.is_published),
                    }}
                    className="h-9"
                  >
                    {course.is_published ? (
                      <>
                        <EyeOffIcon /> Unpublish
                      </>
                    ) : (
                      <>
                        <EyeIcon /> Publish
                      </>
                    )}
                  </ActionButton>
                  <ActionButton
                    action={deleteCourse}
                    fields={{ courseId: course.id }}
                    confirm={`Delete "${course.title}" with all its sections, lessons and files? This cannot be undone.`}
                    variant="destructive"
                    size="icon-sm"
                    label={`Delete ${course.title}`}
                    className="size-11 sm:size-9"
                  >
                    <Trash2Icon />
                  </ActionButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
