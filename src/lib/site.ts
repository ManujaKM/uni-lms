/**
 * Site-wide config. Change the brand name here once and it updates everywhere.
 */
export const siteConfig = {
  name: "[BRAND_NAME]",
  tagline: "University tuition that fits your timetable",
  description:
    "Online tuition for 1st and 2nd year university students in Sri Lanka (UCSC, Moratuwa, Kelaniya, SLIIT, NSBM, IIT). Recorded video lessons, PDF notes and live revision classes.",
  /** Public base URL (used for SEO metadata, sitemap and auth links). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  ),
  nav: [{ href: "/courses", label: "Courses" }],
  contact: {
    /** WhatsApp number in international format without "+". TODO: set the real number. */
    whatsapp: "94770000000",
    whatsappMessage:
      "Hi! I'd like to know more about your university tuition classes.",
  },
} as const;

export function whatsappLink(
  message: string = siteConfig.contact.whatsappMessage,
) {
  return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}
