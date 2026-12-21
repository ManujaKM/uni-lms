import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LessonForm } from "@/components/admin/lesson-form";
import { getAdminCourse, getAdminLesson } from "@/lib/admin/queries";
import { idSchema } from "@/lib/admin/validation";

export const metadata: Metadata = {
  title: "Edit lesson · Admin",
  robots: { index: false },
};

export default async function EditLessonPage({
  params,
}: PageProps<"/admin/courses/[courseId]/lessons/[lessonId]">) {
  const { courseId, lessonId } = await params;
  if (
    !idSchema.safeParse(courseId).success ||
    !idSchema.safeParse(lessonId).success
  )
    notFound();

  const [data, lesson] = await Promise.all([
    getAdminCourse(courseId),
    getAdminLesson(lessonId),
  ]);
  if (!data || !lesson || lesson.sections.course_id !== courseId) notFound();

  return (
    <div className="grid max-w-2xl gap-6 pt-6">
      <div>
        <Link
          href={`/admin/courses/${courseId}#section-${lesson.section_id}`}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← {data.course.title}
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight">
          Edit lesson
        </h1>
      </div>
      <LessonForm
        courseId={courseId}
        sections={data.sections.map((s) => ({ id: s.id, title: s.title }))}
        lesson={lesson}
      />
    </div>
  );
}
