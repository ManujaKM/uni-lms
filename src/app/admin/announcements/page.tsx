import { PencilIcon, Trash2Icon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ActionButton } from "@/components/admin/action-button";
import { AnnouncementForm } from "@/components/admin/announcement-form";
import { Linkified } from "@/components/announcements/announcement-list";
import { FormAlert } from "@/components/auth/form-parts";
import { buttonVariants } from "@/components/ui/button";
import { deleteAnnouncement } from "@/lib/announcements/actions";
import {
  getAdminAnnouncements,
  getAnnouncementCourses,
} from "@/lib/announcements/queries";
import { formatDateTime } from "@/lib/courses/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Announcements · Admin" };

const SAVED: Record<string, string> = {
  posted: "Announcement posted.",
  updated: "Announcement updated.",
  deleted: "Announcement deleted.",
};

async function Content({ searchParams }: PageProps<"/admin/announcements">) {
  const query = await searchParams;
  const notice =
    typeof query.saved === "string" ? SAVED[query.saved] : undefined;
  const [items, courses] = await Promise.all([
    getAdminAnnouncements(),
    getAnnouncementCourses(),
  ]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start">
      <section
        aria-labelledby="new-announcement"
        className="grid gap-4 rounded-xl border p-4 sm:p-5"
      >
        <h2 id="new-announcement" className="font-medium">
          New announcement
        </h2>
        <AnnouncementForm courses={courses} />
      </section>

      <section aria-labelledby="posted" className="grid gap-3">
        {notice && <FormAlert message={notice} />}
        <h2 id="posted" className="font-medium">
          Posted ({items.length})
        </h2>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing posted yet.</p>
        ) : (
          <ul className="grid gap-3">
            {items.map((a) => (
              <li
                key={a.id}
                data-testid="admin-announcement"
                className="grid gap-2 rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-medium",
                      a.course
                        ? "bg-muted text-foreground"
                        : "bg-primary text-primary-foreground",
                    )}
                  >
                    {a.course ? a.course.title : "Everyone"}
                  </span>
                  <time dateTime={a.created_at}>
                    {formatDateTime(a.created_at)}
                  </time>
                </div>
                <h3 className="font-medium">{a.title}</h3>
                <p className="line-clamp-4 text-sm whitespace-pre-line text-muted-foreground">
                  <Linkified text={a.message} />
                </p>
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/admin/announcements/${a.id}`}
                    aria-label={`Edit ${a.title}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "h-9",
                    )}
                  >
                    <PencilIcon /> Edit
                  </Link>
                  <ActionButton
                    action={deleteAnnouncement}
                    fields={{ announcementId: a.id }}
                    confirm={`Delete "${a.title}"? Students will no longer see it.`}
                    label={`Delete ${a.title}`}
                    className="h-9 text-destructive"
                  >
                    <Trash2Icon /> Delete
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminAnnouncementsPage(
  props: PageProps<"/admin/announcements">,
) {
  return (
    <div className="grid gap-6 pt-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Announcements
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Post to every student, or only to students enrolled in one course.
        </p>
      </div>
      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
      >
        <Content {...props} />
      </Suspense>
    </div>
  );
}
