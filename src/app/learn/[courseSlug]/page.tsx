import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { lessonHref } from "@/components/learn/lesson-list";
import { requireUser } from "@/lib/auth/session";
import { coursePlayerPath, enrollPath } from "@/lib/courses/paths";
import { continueLesson, getLearnCourse } from "@/lib/learn/queries";

export const metadata: Metadata = {
  title: "My course",
  robots: { index: false },
};

// /learn/[courseSlug]: continue where the student left off.
async function Continue({ params }: PageProps<"/learn/[courseSlug]">) {
  const { courseSlug } = await params;
  await requireUser(coursePlayerPath(courseSlug));
  const ctx = await getLearnCourse(courseSlug);
  if (!ctx) notFound();
  if (!ctx.isEnrolled && !ctx.isAdmin) redirect(enrollPath(courseSlug));

  const target = continueLesson(ctx.lessons);
  if (target) redirect(lessonHref(courseSlug, target.id));

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-2 px-4 py-10">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        {ctx.course.title}
      </h1>
      <p className="text-muted-foreground">
        The lessons are being prepared. Please check back soon.
      </p>
    </section>
  );
}

export default function LearnPage(props: PageProps<"/learn/[courseSlug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-6">
          <div className="aspect-video animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <Continue {...props} />
    </Suspense>
  );
}
