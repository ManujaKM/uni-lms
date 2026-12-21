import { CheckCircle2Icon } from "lucide-react";
import Link from "next/link";

import { AnnouncementList } from "@/components/announcements/announcement-list";
import { buttonVariants } from "@/components/ui/button";
import { getCourseAnnouncementsForStudent } from "@/lib/announcements/queries";
import { getAuthUser } from "@/lib/auth/session";
import { coursePlayerPath } from "@/lib/courses/paths";
import { cn } from "@/lib/utils";

/**
 * Shown on the public course page only to students actively enrolled in the
 * course: a "Continue learning" link and the course announcements. Renders
 * at request time inside <Suspense>; the rest of the page stays static.
 */
export async function EnrolledPanel({
  courseId,
  courseSlug,
}: {
  courseId: string;
  courseSlug: string;
}) {
  const user = await getAuthUser();
  if (!user) return null;
  const announcements = await getCourseAnnouncementsForStudent(courseId);
  if (!announcements) return null; // not enrolled

  return (
    <section
      aria-labelledby="enrolled-heading"
      data-testid="enrolled-panel"
      className="grid gap-4 rounded-xl border border-emerald-600/30 bg-emerald-600/5 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          id="enrolled-heading"
          className="inline-flex items-center gap-2 font-medium text-emerald-800 dark:text-emerald-300"
        >
          <CheckCircle2Icon className="size-5" /> You&apos;re enrolled in this
          course
        </p>
        <Link
          href={coursePlayerPath(courseSlug)}
          className={cn(buttonVariants(), "h-11 px-5 text-base")}
        >
          Continue learning
        </Link>
      </div>
      <div className="grid gap-2">
        <h2 className="text-sm font-medium">Course announcements</h2>
        <AnnouncementList
          items={announcements}
          showCourse={false}
          emptyText="No announcements for this course yet."
        />
      </div>
    </section>
  );
}
