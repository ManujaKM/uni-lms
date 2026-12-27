import { z } from "zod";

import { UNIVERSITIES } from "@/lib/auth/constants";
import { normalizeSriLankanMobile } from "@/lib/auth/validation";

/** Free resource form (home page lead magnet). */
export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Enter your name." })
    .max(100, { error: "Name is too long." }),
  phone: z.string().transform((value, ctx) => {
    const normalized = normalizeSriLankanMobile(value);
    if (!normalized) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a Sri Lankan mobile number, e.g. 077 123 4567.",
      });
      return z.NEVER;
    }
    return normalized;
  }),
  university: z.enum(UNIVERSITIES, { error: "Choose your university." }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .refine((v) => v === "" || z.email().safeParse(v).success, {
      error: "Enter a valid email address, or leave it empty.",
    })
    .transform((v) => v || null),
  consent: z.literal("on", {
    error: "Please agree so we can send it and contact you on WhatsApp.",
  }),
});

export type LeadFormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
  /** Set after a successful submit. */
  done?: { pdfUrl: string; channelUrl: string };
};
