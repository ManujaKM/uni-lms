import { brand, whatsappLink } from "@/config/brand";

/**
 * Site-wide config. Brand text lives in src/config/brand.ts; this adds the
 * site URL and navigation.
 */
export const siteConfig = {
  name: brand.name,
  tagline: brand.tagline,
  description: brand.description,
  /** Public base URL (used for SEO metadata, sitemap and auth links). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  ),
  nav: [
    { href: "/courses", label: "Courses" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#faq", label: "FAQ" },
  ],
} as const;

export { whatsappLink };
