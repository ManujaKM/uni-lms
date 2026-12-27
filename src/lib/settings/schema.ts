import { z } from "zod";

/**
 * Home page content settings (table `site_settings`, one JSON value per key).
 * Edited at /admin/settings. Every value is parsed with these schemas when it
 * is read, and a missing or invalid value falls back to its default, so a bad
 * row can never break the home page.
 */

/** A site path ("/courses") or an https link. Empty means "not set". */
const linkOrEmpty = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^\/(?!\/)/.test(v) || /^https:\/\/\S+$/.test(v), {
    error: "Use a site path starting with / or an https:// link.",
  });

export const announcementBarSchema = z.object({
  text: z.string().trim().max(160, { error: "Keep it under 160 characters." }),
  link_label: z
    .string()
    .trim()
    .max(40, { error: "Keep it under 40 characters." }),
  link_href: linkOrEmpty,
  /** ISO time; the bar hides after it. */
  ends_at: z.iso.datetime({ offset: true }).nullable(),
});

export const homeSampleSchema = z.object({
  lesson_id: z.uuid().nullable(),
  points: z
    .array(
      z
        .string()
        .trim()
        .max(120, { error: "Keep each point under 120 characters." }),
    )
    .max(3),
});

export const bundleDiscountSchema = z.coerce
  .number({ error: "Enter a number." })
  .int({ error: "Use a whole number." })
  .min(0, { error: "0 to 60." })
  .max(60, { error: "0 to 60." });

export const approvalHoursSchema = z.coerce
  .number({ error: "Enter a number." })
  .int({ error: "Use a whole number." })
  .min(1, { error: "1 to 168 hours." })
  .max(168, { error: "1 to 168 hours." });

export const leadMagnetSchema = z.object({
  title: z.string().trim().max(100, { error: "Keep it under 100 characters." }),
  description: z
    .string()
    .trim()
    .max(300, { error: "Keep it under 300 characters." }),
  pdf_path: linkOrEmpty,
  whatsapp_channel_url: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), {
      error: "Use an https:// link.",
    }),
});

export type AnnouncementBar = z.infer<typeof announcementBarSchema>;
export type HomeSample = z.infer<typeof homeSampleSchema>;
export type LeadMagnet = z.infer<typeof leadMagnetSchema>;

export type SiteSettings = {
  announcementBar: AnnouncementBar;
  homeSample: HomeSample;
  bundleDiscountPercent: number;
  approvalHours: number;
  leadMagnet: LeadMagnet;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  announcementBar: {
    text: "",
    link_label: "View courses",
    link_href: "/courses",
    ends_at: null,
  },
  homeSample: { lesson_id: null, points: [] },
  bundleDiscountPercent: 15,
  approvalHours: 24,
  leadMagnet: {
    title: "Free practice set for SCS1302 Discrete Maths",
    description:
      "Exam-style questions with worked answers, to check where you stand before the exam.",
    pdf_path: "",
    whatsapp_channel_url: "",
  },
};

/** Database keys for each setting. */
export const SETTING_KEYS = {
  announcementBar: "announcement_bar",
  homeSample: "home_sample",
  bundleDiscountPercent: "bundle_discount_percent",
  approvalHours: "approval_hours",
  leadMagnet: "lead_magnet",
} as const satisfies Record<keyof SiteSettings, string>;

const SCHEMAS = {
  announcementBar: announcementBarSchema,
  homeSample: homeSampleSchema,
  bundleDiscountPercent: bundleDiscountSchema,
  approvalHours: approvalHoursSchema,
  leadMagnet: leadMagnetSchema,
};

/** Builds typed settings from raw rows, using defaults for anything missing or invalid. */
export function parseSettings(
  rows: { key: string; value: unknown }[],
): SiteSettings {
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  const out = { ...DEFAULT_SETTINGS } as Record<keyof SiteSettings, unknown>;
  for (const name of Object.keys(SETTING_KEYS) as (keyof SiteSettings)[]) {
    if (!byKey.has(SETTING_KEYS[name])) continue;
    const parsed = SCHEMAS[name].safeParse(byKey.get(SETTING_KEYS[name]));
    if (parsed.success) out[name] = parsed.data;
  }
  return out as SiteSettings;
}

/** Sri Lanka time (+05:30) for <input type="datetime-local"> and back. */
export function isoToColomboLocal(iso: string | null) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 5.5 * 3600 * 1000);
  return d.toISOString().slice(0, 16);
}

export function colomboLocalToIso(local: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  return new Date(`${local}:00+05:30`).toISOString();
}
