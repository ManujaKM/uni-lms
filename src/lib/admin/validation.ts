import { z } from "zod";

import { UNIVERSITIES } from "@/lib/auth/constants";

export const idSchema = z.uuid({ error: "Invalid id." });

/** HTML checkboxes send "on" when ticked and nothing when not. */
const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("")])
  .optional()
  .transform((v) => v === "on" || v === "true");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { error: `Must be at most ${max} characters.` })
    .transform((v) => (v === "" ? null : v));

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** "Data Structures and Algorithms" -> "DSA". A suggestion the admin can edit. */
export function suggestShortCode(title: string) {
  const words = title
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w && !/^(and|of|the|for|to|in|with|a|an)$/i.test(w));
  const code =
    words.length > 1
      ? words.map((w) => w[0]).join("")
      : (words[0] ?? "").slice(0, 4);
  return code
    .toUpperCase()
    .replace(/^[0-9]+/, "")
    .slice(0, 8);
}

export const shortCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z][A-Z0-9]{1,7}$/, {
    error: "2–8 letters or numbers, starting with a letter (e.g. DSA).",
  });

/** "SCS1301": optional official module code. */
const moduleCode = z
  .string()
  .trim()
  .toUpperCase()
  .transform((v) => v.replace(/\s+/g, ""))
  .pipe(
    z.union([
      z.literal("").transform(() => null),
      z.string().regex(/^[A-Z]{2,5}[0-9]{3,5}$/, {
        error: "Use letters then numbers, e.g. SCS1301.",
      }),
    ]),
  );

/** Empty -> null, otherwise a whole number in range. */
const optionalInt = (min: number, max: number, message: string) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.coerce
      .number({ error: message })
      .int({ error: message })
      .min(min, { error: message })
      .max(max, { error: message })
      .nullable(),
  );

/** Price in whole rupees. Empty input is an error, not 0 (Number("") === 0). */
export const priceSchema = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.coerce
    .number({ error: "Enter a price in rupees." })
    .int({ error: "Enter a whole number of rupees." })
    .min(0, { error: "Price cannot be negative." })
    .max(1_000_000, { error: "That price looks too high." }),
);

export const courseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { error: "Title must be at least 3 characters." })
    .max(120, { error: "Title must be at most 120 characters." }),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, { error: "Slug must be at least 3 characters." })
    .max(80, { error: "Slug must be at most 80 characters." })
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
      error: "Use lowercase letters, numbers and single hyphens only.",
    }),
  shortCode: shortCodeSchema,
  code: moduleCode,
  credits: optionalInt(1, 12, "Credits must be a whole number from 1 to 12."),
  symbol: optionalText(6),
  tint: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v.toUpperCase()))
    .pipe(
      z
        .string()
        .regex(/^#[0-9A-F]{6}$/, { error: "Use a colour like #E8EDF8." })
        .nullable(),
    ),
  isFeatured: checkbox,
  description: optionalText(5000),
  university: z.enum(UNIVERSITIES, { error: "Choose a university." }),
  year: z.coerce
    .number({ error: "Choose a year." })
    .int()
    .min(1, { error: "Choose a year." })
    .max(4, { error: "Year must be 1–4." }),
  semester: z.coerce
    .number({ error: "Choose a semester." })
    .int()
    .min(1, { error: "Choose a semester." })
    .max(2, { error: "Semester must be 1 or 2." }),
  priceLkr: priceSchema,
  isPublished: checkbox,
});

export const sectionTitleSchema = z
  .string()
  .trim()
  .min(2, { error: "Section title must be at least 2 characters." })
  .max(120, { error: "Section title must be at most 120 characters." });

/** "2027-01-17T19:00" from <input type="datetime-local">, in Sri Lanka time. */
const colomboDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, {
    error: "Choose a date and time.",
  })
  .transform((v) => new Date(`${v}:00+05:30`).toISOString());

const lessonBase = {
  title: z
    .string()
    .trim()
    .min(2, { error: "Title must be at least 2 characters." })
    .max(160, { error: "Title must be at most 160 characters." }),
  sectionId: idSchema,
  isFreePreview: checkbox,
};

/**
 * One schema per lesson type: only the fields for that type are kept, the
 * others are cleared when saving.
 */
export const lessonSchema = z.discriminatedUnion("type", [
  z.object({
    ...lessonBase,
    type: z.literal("video"),
    bunnyVideoId: z
      .string()
      .trim()
      .pipe(
        z.guid({ error: "Paste the Bunny video ID (looks like 1a2b3c4d-…)." }),
      ),
  }),
  z.object({
    ...lessonBase,
    type: z.literal("pdf"),
    filePath: z
      .string()
      .trim()
      .min(1, { error: "Upload a PDF file." })
      .regex(/^[0-9a-f-]{36}\/[A-Za-z0-9._-]+\.pdf$/, {
        error: "Upload a PDF file.",
      }),
  }),
  z.object({
    ...lessonBase,
    type: z.literal("live"),
    liveUrl: z
      .string()
      .trim()
      .pipe(
        z.url({
          protocol: /^https$/,
          error: "Enter the full https:// meeting link.",
        }),
      ),
    liveAt: colomboDateTime,
  }),
]);

export const MAX_PDF_BYTES = 50 * 1024 * 1024; // matches the bucket limit

export const uploadRequestSchema = z.object({
  courseId: idSchema,
  fileName: z.string().trim().min(1).max(200),
  fileSize: z.coerce
    .number()
    .int()
    .positive()
    .max(MAX_PDF_BYTES, { error: "PDF must be 50 MB or smaller." }),
  contentType: z.literal("application/pdf", {
    error: "Only PDF files can be uploaded.",
  }),
});
