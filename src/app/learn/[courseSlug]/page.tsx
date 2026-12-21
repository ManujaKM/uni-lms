import { CheckCircle2Icon } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth/session";
import { LESSON_TYPE_LABEL, formatDate } from "@/lib/courses/format";
import { coursePlayerPath, enrollPath } from "@/lib/courses/paths";
import { getCourseBySlug } from "@/lib/courses/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "My course",
  robots: { index: false },
};

// The lesson player (Bunny video, signed PDFs) is built in roadmap step 7.
// This page already enforces access: enrolled students only.
async function Learn({ params }: PageProps<"/learn/[courseSlug]">) {
  const { courseSlug } = await params;
  const user = await requireUser(coursePlayerPath(courseSlug));

  const detail = await getCourseBySlug(courseSlug);
  if (!detail) notFound();
  const { course, sections } = detail;

  const supabase = await createClient();
  const [{ data: enrolled }, { data: enrollment }] = await Promise.all([
    supabase.rpc("is_enrolled", { p_course_id: course.id }),
    supabase
      .from("enrollments")
      .select("expires_at")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .maybeSingle(),
  ]);
  if (!enrolled) redirect(enrollPath(course.slug));

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-6 sm:py-10">
      <div>
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2Icon className="size-4" /> Enrolled
          {enrollment?.expires_at &&
            ` · access until ${formatDate(enrollment.expires_at)}`}
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {course.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The lesson player is on its way. Your lessons will open here.
        </p>
      </div>
      <ol className="grid gap-3">
        {sections.map((section) => (
          <li key={section.id} className="rounded-xl border p-4">
            <h2 className="font-medium">{section.title}</h2>
            <ul className="mt-2 grid gap-1 text-sm">
              {section.lessons.map((lesson) => (
                <li key={lesson.id} className="flex justify-between gap-3">
                  <span>{lesson.title}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {LESSON_TYPE_LABEL[lesson.type]}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function LearnPage(props: PageProps<"/learn/[courseSlug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-10">
          <div className="h-8 w-2/3 animate-pulse rounded-lg bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <Learn {...props} />
    </Suspense>
  );
}
