import { z } from "zod";

import { DEPOSIT_METHOD_VALUES, REJECT_REASONS } from "./constants";

/** Today's date in Sri Lanka as YYYY-MM-DD. */
export function colomboToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function daysBetween(from: string, to: string) {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

const MAX_DEPOSIT_AGE_DAYS = 90;

/** The fields typed on the slip form (the file is checked separately). */
export const slipDetailsSchema = z.object({
  courseId: z.uuid({ error: "Invalid course." }),
  depositDate: z.iso
    .date({ error: "Choose the date on the slip." })
    .refine((d) => d <= colomboToday(), {
      error: "The deposit date cannot be in the future.",
    })
    .refine((d) => daysBetween(d, colomboToday()) <= MAX_DEPOSIT_AGE_DAYS, {
      error: `The deposit must be from the last ${MAX_DEPOSIT_AGE_DAYS} days.`,
    }),
  // Empty input must be an error, not silently 0 (Number("") === 0).
  depositedAmount: z.preprocess(
    (v) =>
      typeof v === "string" ? v.replace(/[,\s]|^Rs\.?/gi, "") || undefined : v,
    z.coerce
      .number({ error: "Enter the amount on the slip, e.g. 4500." })
      .int({ error: "Enter whole rupees, e.g. 4500." })
      .min(1, { error: "Enter the amount on the slip, e.g. 4500." })
      .max(10_000_000, { error: "That amount looks too high." }),
  ),
  depositMethod: z.enum(DEPOSIT_METHOD_VALUES, {
    error: "Choose how you paid.",
  }),
  note: z
    .string()
    .trim()
    .max(500, { error: "Keep the note under 500 characters." })
    .transform((v) => (v === "" ? null : v)),
});

export type SlipDetails = z.infer<typeof slipDetailsSchema>;

export const reviewSchema = z.object({
  paymentId: z.uuid({ error: "Invalid payment." }),
});

/** Reject: pick a listed reason, or "other" with a typed one. */
export const rejectSchema = z
  .object({
    paymentId: z.uuid({ error: "Invalid payment." }),
    reason: z.enum([...REJECT_REASONS, "other"], {
      error: "Choose a reason.",
    }),
    otherReason: z.string().trim().max(300, {
      error: "Keep the reason under 300 characters.",
    }),
  })
  .superRefine((v, ctx) => {
    if (v.reason === "other" && v.otherReason.length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["otherReason"],
        message:
          "Type the reason the student will see (at least 5 characters).",
      });
    }
  })
  .transform((v) => ({
    paymentId: v.paymentId,
    reason: v.reason === "other" ? v.otherReason : v.reason,
  }));
