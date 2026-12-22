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
   * Tutor shown on the home and course pages.
   * TODO: confirm the degree and intro text, and add a photo: put it in
   * public/ (e.g. public/tutor.jpg) and set photo to "/tutor.jpg".
   * Without a photo the initials are shown.
   */
  tutor: {
    name: "Manuja Munasinghe",
    degree: "BSc in Computer Science, University of Colombo School of Computing",
    intro: [
      "I studied Computer Science at UCSC, so I know exactly how these modules are taught and examined.",
      "I explain every topic step by step, in Sinhala and English, with past-paper style questions so you know what to expect in the exam.",
    ],
    photo: null as string | null,
  },
  /** TODO: set the public contact email. The footer hides it while empty. */
  email: "",
  colors: {
    primary: "#2B4BEE",
    ink: "#0E1530",
  },
} as const;

export function whatsappLink(message: string = brand.whatsappMessage) {
  return `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
