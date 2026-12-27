import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { createPublicClient } from "@/lib/supabase/public";

import { DEFAULT_SETTINGS, parseSettings, type SiteSettings } from "./schema";

/** Call updateTag(SETTINGS_TAG) after saving settings. */
export const SETTINGS_TAG = "settings";

/**
 * All site settings, read as anon (public read) and cached. If the table is
 * missing or unreachable the defaults are used, so pages still render.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("site_settings")
    .select("key, value");
  if (error || !data) return DEFAULT_SETTINGS;
  return parseSettings(data);
}

/**
 * The announcement bar when it has text and its end date (if any) hasn't
 * passed when the cache was filled. The browser checks the end date again.
 */
export async function getActiveAnnouncement() {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("hours");

  const { announcementBar } = await getSiteSettings();
  if (!announcementBar.text) return null;
  if (
    announcementBar.ends_at &&
    Date.parse(announcementBar.ends_at) < Date.now()
  )
    return null;
  return announcementBar;
}
