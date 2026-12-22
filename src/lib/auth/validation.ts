import { z } from "zod";

import {
  OTHER_PROGRAMME,
  programmesFor,
  UNIVERSITIES,
} from "@/lib/auth/constants";

/**
 * Sri Lankan mobile numbers: 07XXXXXXXX, 7XXXXXXXX, +947XXXXXXXX or
 * 00947XXXXXXXX (spaces and dashes allowed). Stored as +947XXXXXXXX.
 */
export function normalizeSriLankanMobile(input: string): string | null {
  const digits = input.replace(/[\s()-]/g, "");
  const match = digits.match(/^(?:\+94|0094|94|0)?(7\d{8})$/);
  return match ? `+94${match[1]}` : null;
}

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address." }));

const password = z
  .string()
  .min(8, { error: "Password must be at least 8 characters." })
  .max(72, { error: "Password must be at most 72 characters." });

const fullName = z
  .string()
  .trim()
  .min(2, { error: "Enter your full name." })
  .max(100, { error: "Name is too long." });

const phone = z.string().transform((value, ctx) => {
  const normalized = normalizeSriLankanMobile(value);
  if (!normalized) {
    ctx.addIssue({
      code: "custom",
      message: "Enter a valid Sri Lankan mobile number, e.g. 0771234567.",
    });
    return z.NEVER;
  }
  return normalized;
});

const university = z.enum(UNIVERSITIES, {
  error: "Choose your university.",
});

const CHOOSE_PROGRAMME = "Choose your degree programme.";

/** The select value; "Other" means the typed text in degreeProgrammeOther. */
const programmeFields = {
  degreeProgramme: z
    .string({ error: CHOOSE_PROGRAMME })
    .trim()
    .min(1, { error: CHOOSE_PROGRAMME }),
  degreeProgrammeOther: z.string().trim().optional(),
};

type ProgrammeInput = {
  university?: unknown;
  degreeProgramme?: unknown;
  degreeProgrammeOther?: unknown;
};

/**
 * The programme must be one listed for the chosen university, or "Other" with
 * a typed name. Runs even when other fields are invalid (`when`), so every
 * error shows at once.
 */
function checkProgramme(v: ProgrammeInput, ctx: z.RefinementCtx) {
  const choice =
    typeof v.degreeProgramme === "string" ? v.degreeProgramme.trim() : "";
  if (!choice) return; // "Choose your degree programme." comes from the field itself
  if (choice === OTHER_PROGRAMME) {
    const typed =
      typeof v.degreeProgrammeOther === "string"
        ? v.degreeProgrammeOther.trim()
        : "";
    if (typed.length < 2 || typed.length > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["degreeProgrammeOther"],
        message:
          typed.length > 100
            ? "Programme name is too long."
            : "Type the name of your degree programme.",
      });
    }
    return;
  }
  const uni = typeof v.university === "string" ? v.university : "";
  if (uni && !programmesFor(uni).includes(choice)) {
    ctx.addIssue({
      code: "custom",
      path: ["degreeProgramme"],
      message: CHOOSE_PROGRAMME,
    });
  }
}

/** The text we store: the listed programme, or the typed one for "Other". */
function resolveProgramme<
  T extends { degreeProgramme: string; degreeProgrammeOther?: string },
>({ degreeProgrammeOther, ...rest }: T) {
  return rest.degreeProgramme === OTHER_PROGRAMME
    ? { ...rest, degreeProgramme: degreeProgrammeOther ?? "" }
    : rest;
}

const always = { when: () => true };

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: "Enter your password." }),
});

export const signupSchema = z
  .object({
    fullName,
    email,
    phone,
    university,
    ...programmeFields,
    password,
  })
  .superRefine(checkProgramme, always)
  .transform(resolveProgramme);

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z
  .object({ fullName, phone, university, ...programmeFields })
  .superRefine(checkProgramme, always)
  .transform(resolveProgramme);
