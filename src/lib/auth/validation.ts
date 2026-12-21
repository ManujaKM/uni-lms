import { z } from "zod";

import { UNIVERSITIES } from "@/lib/auth/constants";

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

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: "Enter your password." }),
});

export const signupSchema = z.object({
  fullName,
  email,
  phone,
  university,
  password,
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({ fullName, phone, university });
