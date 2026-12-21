import { z } from "zod";

export const announcementSchema = z.object({
  /** "all" = every student; otherwise a course id. */
  audience: z.union([z.literal("all"), z.uuid()], {
    error: "Choose who should see this.",
  }),
  title: z
    .string()
    .trim()
    .min(3, { error: "Title must be at least 3 characters." })
    .max(120, { error: "Title must be at most 120 characters." }),
  message: z
    .string()
    .trim()
    .min(5, { error: "Write a message (at least 5 characters)." })
    .max(2000, { error: "Keep the message under 2000 characters." }),
});
