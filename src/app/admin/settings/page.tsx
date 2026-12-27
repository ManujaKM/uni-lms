import type { Metadata } from "next";

import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/settings/queries";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Home page settings · Admin" };

/** Free-preview video lessons on published courses: the choices for the home sample. */
async function getSampleLessonOptions() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select(
      "id, title, sections!inner(courses!inner(title, code, is_published))",
    )
    .eq("is_free_preview", true)
    .eq("type", "video")
    .not("bunny_video_id", "is", null)
    .order("title");
  return (data ?? [])
    .filter((l) => l.sections.courses.is_published)
    .map((l) => ({
      value: l.id,
      label: `${l.sections.courses.code ? `${l.sections.courses.code} · ` : ""}${l.sections.courses.title} — ${l.title}`,
    }));
}

export default async function AdminSettingsPage() {
  const [settings, lessons] = await Promise.all([
    getSiteSettings(),
    getSampleLessonOptions(),
  ]);
  return (
    <div className="grid max-w-3xl gap-6 pt-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Home page settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Content for the announcement bar, free sample lesson, pricing, payment
          steps and the free resource. Saving updates the home page straight
          away.
        </p>
      </div>
      <SettingsForm settings={settings} lessons={lessons} />
    </div>
  );
}
