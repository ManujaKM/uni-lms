import type { Metadata } from "next";
import Link from "next/link";

import { CourseForm } from "@/components/admin/course-form";

export const metadata: Metadata = {
  title: "New course · Admin",
  robots: { index: false },
};

export default function NewCoursePage() {
  return (
    <div className="grid max-w-2xl gap-6 pt-6">
      <div>
        <Link
          href="/admin/courses"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Courses
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight">
          New course
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create the course first, then add sections and lessons.
        </p>
      </div>
      <CourseForm />
    </div>
  );
}
