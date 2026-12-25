/**
 * Brand: the single source of truth for the name, tagline and contact details.
 * Change them here and they update everywhere (header, footer, metadata,
 * icons, Open Graph image).
 */
export const brand = {
  name: "Modulo",
  shortName: "M",
  tagline: "University modules, simplified.",
  description:
    "Video lessons, notes and live revision classes for 1st and 2nd year university students in Sri Lanka.",
  tutorName: "Manuja",
  /**
   * WhatsApp number in international format without "+" (e.g. 94771234567),
   * from NEXT_PUBLIC_WHATSAPP_NUMBER. The fallback is a placeholder.
   */
  whatsappNumber:
    (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "") ||
    "94770000000",
  whatsappMessage: "Hi! I'd like to know more about Modulo classes.",
  /**
   * Tutor shown on the home and course pages. The photo lives in public/
   * (square crop); set photo to null to show the initials instead.
   */
  tutor: {
    name: "Manuja Munasinghe",
    degree:
      "BSc in Computer Science, University of Colombo School of Computing",
    intro: [
      "I studied Computer Science at UCSC, so I know exactly how these modules are taught and examined.",
      "I explain every topic step by step, in Sinhala and English, with past-paper style questions so you know what to expect in the exam.",
    ],
    photo: "/tutor.jpg" as string | null,
  },
  /** TODO: set the public contact email. The footer hides it while empty. */
  email: "",
  colors: {
    primary: "#1E3A8A",
    gold: "#F5B524",
    ink: "#0B1533",
  },
} as const;

/**
 * Date of the next university exams, as "YYYY-MM-DD" (Sri Lanka time), for the
 * "Next exams in X days" countdown on the home page. TODO: set it before each
 * exam season. null (or a date that has passed) hides the section.
 */
export const EXAM_DATE: string | null = null;

export function whatsappLink(message: string = brand.whatsappMessage) {
  return `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
