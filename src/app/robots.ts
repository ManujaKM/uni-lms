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
        "/enroll/",
        "/learn/",
        "/courses/*/preview/",
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
