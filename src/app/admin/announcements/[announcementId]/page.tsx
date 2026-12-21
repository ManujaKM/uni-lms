import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AnnouncementForm } from "@/components/admin/announcement-form";
import { idSchema } from "@/lib/admin/validation";
import {
  getAdminAnnouncement,
  getAnnouncementCourses,
} from "@/lib/announcements/queries";

export const metadata: Metadata = { title: "Edit announcement · Admin" };

async function Edit({
  params,
}: PageProps<"/admin/announcements/[announcementId]">) {
  const { announcementId } = await params;
  const id = idSchema.safeParse(announcementId);
  if (!id.success) notFound();
  const [announcement, courses] = await Promise.all([
    getAdminAnnouncement(id.data),
    getAnnouncementCourses(),
  ]);
  if (!announcement) notFound();
  return <AnnouncementForm courses={courses} announcement={announcement} />;
}

export default function EditAnnouncementPage(
  props: PageProps<"/admin/announcements/[announcementId]">,
) {
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4 pt-4">
      <Link
        href="/admin/announcements"
        className="inline-flex min-h-11 items-center gap-1 justify-self-start text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> All announcements
      </Link>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Edit announcement
      </h1>
      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
      >
        <Edit {...props} />
      </Suspense>
    </div>
  );
}
