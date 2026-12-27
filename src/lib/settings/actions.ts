"use server";

import { updateTag } from "next/cache";
import { z } from "zod";

import type { AdminFormState } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/auth/session";
import { reportError } from "@/lib/monitoring/server";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

import { SETTINGS_TAG } from "./queries";
import {
  announcementBarSchema,
  approvalHoursSchema,
  bundleDiscountSchema,
  colomboLocalToIso,
  homeSampleSchema,
  leadMagnetSchema,
  SETTING_KEYS,
} from "./schema";

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

const FIELDS = [
  "ann_text",
  "ann_link_label",
  "ann_link_href",
  "ann_ends_at",
  "sample_lesson_id",
  "sample_point_1",
  "sample_point_2",
  "sample_point_3",
  "bundle_discount",
  "approval_hours",
  "lead_title",
  "lead_description",
  "lead_pdf_path",
  "lead_channel_url",
] as const;

/** Saves every home page setting at once (admin only; RLS also checks). */
export async function saveSiteSettings(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const values = Object.fromEntries(
    FIELDS.map((f) => [f, str(formData, f)]),
  ) as Record<(typeof FIELDS)[number], string>;
  const fieldErrors: Record<string, string[] | undefined> = {};
  const fail = (field: string, error: z.ZodError) => {
    fieldErrors[field] = error.issues.map((i) => i.message);
  };

  const endsAt = values.ann_ends_at
    ? colomboLocalToIso(values.ann_ends_at)
    : null;
  if (values.ann_ends_at && !endsAt)
    fieldErrors.ann_ends_at = ["Pick a valid date and time."];
  const announcement = announcementBarSchema.safeParse({
    text: values.ann_text,
    link_label: values.ann_link_label,
    link_href: values.ann_link_href,
    ends_at: endsAt,
  });
  if (!announcement.success) {
    for (const issue of announcement.error.issues) {
      const key =
        {
          text: "ann_text",
          link_label: "ann_link_label",
          link_href: "ann_link_href",
          ends_at: "ann_ends_at",
        }[String(issue.path[0])] ?? "ann_text";
      fieldErrors[key] = [issue.message];
    }
  }

  const sample = homeSampleSchema.safeParse({
    lesson_id: values.sample_lesson_id || null,
    points: [
      values.sample_point_1,
      values.sample_point_2,
      values.sample_point_3,
    ]
      .map((p) => p.trim())
      .filter(Boolean),
  });
  if (!sample.success) {
    for (const issue of sample.error.issues) {
      const key =
        issue.path[0] === "lesson_id"
          ? "sample_lesson_id"
          : `sample_point_${Number(issue.path[1] ?? 0) + 1}`;
      fieldErrors[key] = [issue.message];
    }
  }

  const discount = bundleDiscountSchema.safeParse(values.bundle_discount);
  if (!discount.success) fail("bundle_discount", discount.error);
  const hours = approvalHoursSchema.safeParse(values.approval_hours);
  if (!hours.success) fail("approval_hours", hours.error);

  const lead = leadMagnetSchema.safeParse({
    title: values.lead_title,
    description: values.lead_description,
    pdf_path: values.lead_pdf_path,
    whatsapp_channel_url: values.lead_channel_url,
  });
  if (!lead.success) {
    for (const issue of lead.error.issues) {
      const key =
        {
          title: "lead_title",
          description: "lead_description",
          pdf_path: "lead_pdf_path",
          whatsapp_channel_url: "lead_channel_url",
        }[String(issue.path[0])] ?? "lead_title";
      fieldErrors[key] = [issue.message];
    }
  }

  if (
    Object.keys(fieldErrors).length > 0 ||
    !announcement.success ||
    !sample.success ||
    !discount.success ||
    !hours.success ||
    !lead.success
  ) {
    return { error: "Please fix the highlighted fields.", fieldErrors, values };
  }

  const rows: { key: string; value: Json }[] = [
    { key: SETTING_KEYS.announcementBar, value: announcement.data },
    { key: SETTING_KEYS.homeSample, value: sample.data },
    { key: SETTING_KEYS.bundleDiscountPercent, value: discount.data },
    { key: SETTING_KEYS.approvalHours, value: hours.data },
    { key: SETTING_KEYS.leadMagnet, value: lead.data },
  ];
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert(rows);
  if (error) {
    reportError("settings", "save", error);
    return { error: "Could not save the settings. Please try again.", values };
  }
  updateTag(SETTINGS_TAG);
  return { message: "Settings saved. The home page shows them now.", values };
}
