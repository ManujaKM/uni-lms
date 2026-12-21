import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LessonForm } from "@/components/admin/lesson-form";
import { getAdminCourse } from "@/lib/admin/queries";
import { idSchema } from "@/lib/admin/validation";

export const metadata: Metadata = {
  title: "New lesson · Admin",
  robots: { index: false },
};

export default async function NewLessonPage({
  params,
  searchParams,
}: PageProps<"/admin/courses/[courseId]/lessons/new">) {
  const [{ courseId }, query] = await Promise.all([params, searchParams]);
  if (!idSchema.safeParse(courseId).success) notFound();

  const data = await getAdminCourse(courseId);
  if (!data) notFound();

  const sectionParam =
    typeof query.section === "string" ? query.section : undefined;
  const sections = data.sections.map((s) => ({ id: s.id, title: s.title }));

  return (
    <div className="grid max-w-2xl gap-6 pt-6">
      <div>
        <Link
          href={`/admin/courses/${courseId}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {data.course.title}
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight">
          New lesson
        </h1>
      </div>
      {sections.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          Add a section to this course first.
        </p>
      ) : (
        <LessonForm
          courseId={courseId}
          sections={sections}
          defaultSectionId={
            sections.some((s) => s.id === sectionParam)
              ? sectionParam
              : sections[0].id
          }
        />
      )}
    </div>
  );
}
