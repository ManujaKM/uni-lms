"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { DEFAULT_AFTER_LOGIN, safeNext } from "@/lib/auth/constants";
import { getAuthUser, getProfile } from "@/lib/auth/session";
import {
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  resetPasswordSchema,
  signupSchema,
} from "@/lib/auth/validation";
import {
  RATE_LIMITS,
  TOO_MANY_ATTEMPTS,
  clientIp,
  hashKey,
  isRateLimited,
} from "@/lib/rate-limit";
import { reportError, trackServerEvent } from "@/lib/monitoring/server";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

export type FormState = {
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Echo of submitted (non-secret) values, to refill the form after errors. */
  values?: Record<string, string>;
  /**
   * Set when the sign-in state changed. The form does a full page load to this
   * path (not a client-side navigation), so no page cached while signed out
   * (or signed in) is ever reused.
   */
  redirectTo?: string;
};

function formValues(formData: FormData, keys: string[]) {
  const values: Record<string, string> = {};
  for (const key of keys) {
    const v = formData.get(key);
    if (typeof v === "string") values[key] = v;
  }
  return values;
}

function invalid(error: z.ZodError, values: Record<string, string>) {
  return {
    fieldErrors: z.flattenError(error).fieldErrors as Record<
      string,
      string[] | undefined
    >,
    values,
  } satisfies FormState;
}

/** Auth errors caused by the user (wrong input, limits), not by our system. */
const EXPECTED_AUTH_CODES = new Set([
  "over_email_send_rate_limit",
  "over_request_rate_limit",
  "invalid_credentials",
  "email_not_confirmed",
  "weak_password",
  "same_password",
  "user_already_exists",
  "email_exists",
  "email_address_invalid",
  "signup_disabled",
]);

function isUnexpectedAuthError(error: { status?: number; code?: string }) {
  if (error.status === 429) return false;
  if (error.code && EXPECTED_AUTH_CODES.has(error.code)) return false;
  return true;
}

function friendlyAuthError(error: {
  message: string;
  status?: number;
  code?: string;
}) {
  if (error.status === 429 || error.code === "over_email_send_rate_limit") {
    return TOO_MANY_ATTEMPTS;
  }
  if (error.code === "invalid_credentials") return "Wrong email or password.";
  if (error.code === "email_not_confirmed") {
    return "Please confirm your email first. Check your inbox for the link.";
  }
  if (error.code === "weak_password") {
    return "That password is too weak. Try a longer one.";
  }
  if (error.code === "same_password") {
    return "Choose a password different from your old one.";
  }
  return "Something went wrong. Please try again.";
}

// ---------------------------------------------------------------------------

export async function signUp(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = formValues(formData, [
    "fullName",
    "email",
    "phone",
    "university",
    "degreeProgramme",
    "degreeProgrammeOther",
  ]);
  const parsed = signupSchema.safeParse({
    ...values,
    password: formData.get("password"),
  });
  if (!parsed.success) return invalid(parsed.error, values);

  const { fullName, email, phone, university, degreeProgramme, password } =
    parsed.data;
  const ip = await clientIp();
  if (
    await isRateLimited([
      ip && { key: `signup:ip:${ip}`, ...RATE_LIMITS.signupPerIp },
    ])
  ) {
    return { error: TOO_MANY_ATTEMPTS, values };
  }

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();

  // Profile fields go into user metadata; the on_auth_user_created trigger
  // copies them into public.profiles (role is always 'student').
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=${DEFAULT_AFTER_LOGIN}`,
      data: {
        full_name: fullName,
        phone,
        university,
        degree_programme: degreeProgramme,
      },
    },
  });

  if (error) {
    if (isUnexpectedAuthError(error)) {
      reportError("auth", "signup", error, { code: error.code ?? null });
    }
    return { error: friendlyAuthError(error), values };
  }

  trackServerEvent("signup_completed", { method: "email", university });

  // Email confirmation off: we already have a session.
  if (data.session) return { redirectTo: DEFAULT_AFTER_LOGIN };

  // Same message whether or not the email was already registered, so the form
  // can't be used to discover who has an account.
  return {
    message: `Almost done! We sent a confirmation link to ${email}. Open it to activate your account.`,
  };
}

export async function signIn(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = formValues(formData, ["email"]);
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return invalid(parsed.error, values);

  // Every attempt counts (right or wrong password), per email and per IP.
  const ip = await clientIp();
  const limited = await isRateLimited([
    {
      key: `login:email:${hashKey(parsed.data.email)}`,
      ...RATE_LIMITS.loginPerEmail,
    },
    ip && { key: `login:ip:${ip}`, ...RATE_LIMITS.loginPerIp },
  ]);
  if (limited) return { error: TOO_MANY_ATTEMPTS, values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: friendlyAuthError(error), values };

  return { redirectTo: safeNext(formData.get("next")?.toString()) };
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNext(formData.get("next")?.toString());
  const supabase = await createClient();
  const siteUrl = await getSiteUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error || !data.url) {
    redirect("/login?error=oauth_unavailable");
  }
  redirect(data.url);
}

/** Signs out. The caller (LogoutButton) then does a full page load to "/". */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = formValues(formData, ["email"]);
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);

  const ip = await clientIp();
  const limited = await isRateLimited([
    {
      key: `reset:email:${hashKey(parsed.data.email)}`,
      ...RATE_LIMITS.resetPerEmail,
    },
    ip && { key: `reset:ip:${ip}`, ...RATE_LIMITS.resetPerIp },
  ]);
  if (limited) return { error: TOO_MANY_ATTEMPTS, values };

  const supabase = await createClient();
  const siteUrl = await getSiteUrl();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
    },
  );

  if (
    error &&
    (error.status === 429 || error.code === "over_email_send_rate_limit")
  ) {
    return { error: friendlyAuthError(error), values };
  }

  // Don't reveal whether the account exists.
  return {
    message:
      "If an account exists for that email, we sent a link to reset your password.",
  };
}

export async function updatePassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return invalid(parsed.error, {});

  const user = await getAuthUser();
  if (!user) {
    return { error: "Your reset link has expired. Please request a new one." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) return { error: friendlyAuthError(error) };

  redirect("/dashboard?message=password-updated");
}

const PROFILE_KEYS = [
  "fullName",
  "phone",
  "university",
  "degreeProgramme",
  "degreeProgrammeOther",
];

/** Signed-in student edits their name, phone, university and programme. */
export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getAuthUser();
  if (!user) redirect("/login?next=/dashboard/profile");

  const values = formValues(formData, PROFILE_KEYS);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      university: parsed.data.university,
      degree_programme: parsed.data.degreeProgramme,
    })
    .eq("id", user.id);
  if (error)
    return { error: "Could not save your details. Please try again.", values };

  refresh(); // header name, dashboard greeting
  return { message: "Your profile was saved.", values };
}

export async function completeProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = formValues(formData, PROFILE_KEYS);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);

  const user = await getAuthUser();
  if (!user) redirect("/login?next=/complete-profile");
  // First time here after a Google sign-up (no phone yet): count the sign-up.
  const before = await getProfile();
  const firstGoogleSignup =
    !before?.phone && user.provider === "google";

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      university: parsed.data.university,
      degree_programme: parsed.data.degreeProgramme,
    })
    .eq("id", user.id);
  if (error) {
    reportError("auth", "complete-profile", error);
    return { error: "Could not save your details. Please try again.", values };
  }

  if (firstGoogleSignup) {
    trackServerEvent("signup_completed", {
      method: "google",
      university: parsed.data.university,
    });
  }
  redirect(safeNext(formData.get("next")?.toString()));
}
