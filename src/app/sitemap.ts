import type { MetadataRoute } from "next";

import { getPublishedSlugs } from "@/lib/courses/queries";
import { siteConfig } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let slugs: string[] = [];
  try {
    slugs = await getPublishedSlugs();
  } catch {
    // Keep the static entries if Supabase is unreachable.
  }

  return [
    { url: `${siteConfig.url}/`, changeFrequency: "weekly", priority: 1 },
    {
      url: `${siteConfig.url}/courses`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...slugs.map((slug) => ({
      url: `${siteConfig.url}/courses/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
