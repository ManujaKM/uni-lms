import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/admin",
        "/auth/",
        "/complete-profile",
        "/reset-password",
        "/courses/*/enroll",
        "/courses/*/preview/",
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
