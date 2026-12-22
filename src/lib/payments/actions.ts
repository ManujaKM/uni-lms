"use server";

import { randomUUID } from "node:crypto";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { AdminFormState } from "@/lib/admin/actions";
import { getAuthUser, requireAdmin } from "@/lib/auth/session";
import { coursePlayerPath, enrollPath } from "@/lib/courses/paths";
import { reportError, trackServerEvent } from "@/lib/monitoring/server";
import { RATE_LIMITS, isRateLimited } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { STORAGE_BUCKETS } from "@/types";

import { getBankDetails } from "./bank";
import { checkSlipFile } from "./slip-file";
import { rejectSchema, reviewSchema, slipDetailsSchema } from "./validation";

/*
 * Every exported function here is a public endpoint. Student actions verify
 * the user and validate with zod; the database (RLS + payments_guard) then
 * forces the amount, status and reference. Admin actions start with
 * requireAdmin(), and approve_payment()/reject_payment() check again.
 */

export type SlipFormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};

const SLIP_FIELDS = [
  "courseId",
  "depositDate",
  "depositedAmount",
  "depositMethod",
  "note",
] as const;

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

function fieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
}

const TOO_MANY_UPLOADS =
  "You have uploaded too many slips. Please try again later, or contact us on WhatsApp.";

/** Console + Sentry (personal data is scrubbed in the Sentry configs). */
function logError(action: string, error: unknown) {
  reportError("payments", action, error);
}

/** Removes a slip we uploaded when saving the payment then failed. */
async function removeUploadedSlip(path: string) {
  const { error } = await createAdminClient()
    .storage.from(STORAGE_BUCKETS.paymentSlips)
    .remove([path]);
  if (error) logError("remove orphan slip", error);
}

/**
 * Student: upload a deposit slip for a course. Creates a pending payment (the
 * database opens a pending enrollment), or updates the student's existing
 * pending payment for the course instead of creating a duplicate.
 */
export async function submitSlip(
  _prev: SlipFormState,
  formData: FormData,
): Promise<SlipFormState> {
  const user = await getAuthUser();
  if (!user) redirect("/login?next=/dashboard");

  const values = Object.fromEntries(
    SLIP_FIELDS.map((k) => [k, str(formData, k)]),
  );
  if (
    await isRateLimited([
      { key: `slip:user:${user.id}`, ...RATE_LIMITS.slipPerUser },
    ])
  ) {
    return { error: TOO_MANY_UPLOADS, values };
  }

  const parsed = slipDetailsSchema.safeParse(values);
  const slip = await checkSlipFile(formData.get("slip"));
  if (!parsed.success || !slip.ok) {
    return {
      fieldErrors: {
        ...(parsed.success ? {} : fieldErrors(parsed.error)),
        ...(slip.ok ? {} : { slip: [slip.error] }),
      },
      values,
    };
  }
  const details = parsed.data;

  if (!getBankDetails()) {
    return { error: "Payments are not open yet. Please contact us.", values };
  }

  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("id, slug, price_lkr")
    .eq("id", details.courseId)
    .eq("is_published", true)
    .maybeSingle();
  if (!course || course.price_lkr <= 0) {
    return { error: "This course is not open for enrollment.", values };
  }

  const [{ data: enrolled }, { data: pending }] = await Promise.all([
    supabase.rpc("is_enrolled", { p_course_id: course.id }),
    supabase
      .from("payments")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .eq("status", "pending")
      .maybeSingle(),
  ]);
  if (enrolled) redirect(coursePlayerPath(course.slug));

  // payment-slips/<user_id>/<payment_id>/<time>.<ext>. A re-upload adds a new
  // file; older ones are kept as a record (students cannot delete slips).
  const paymentId = pending?.id ?? randomUUID();
  const path = `${user.id}/${paymentId}/${Date.now()}.${slip.file.extension}`;
  const upload = await supabase.storage
    .from(STORAGE_BUCKETS.paymentSlips)
    .upload(path, slip.file.body, {
      contentType: slip.file.contentType,
      upsert: false,
    });
  if (upload.error) {
    // The storage policy allows 10 slips per student per 24 hours.
    if (/row-level security/i.test(upload.error.message)) {
      return { error: TOO_MANY_UPLOADS, values };
    }
    logError("upload slip", upload.error);
    return {
      error: "Could not upload your slip. Check your connection and try again.",
      values,
    };
  }

  const row = {
    slip_path: path,
    deposit_date: details.depositDate,
    deposited_amount_lkr: details.depositedAmount,
    deposit_method: details.depositMethod,
    student_note: details.note,
  };
  const saved = pending
    ? await supabase
        .from("payments")
        .update(row)
        .eq("id", pending.id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle()
    : await supabase
        .from("payments")
        .insert({
          ...row,
          id: paymentId,
          user_id: user.id,
          course_id: course.id,
          amount_lkr: course.price_lkr, // the database enforces the real price
          method: "bank_transfer",
        })
        .select("id")
        .single();

  if (saved.error || !saved.data) {
    await removeUploadedSlip(path);
    if (saved.error?.code === "23505" || !saved.error) {
      // Another submit won the race, or the payment was just reviewed.
      return {
        error: "Your payment was updated in another tab. Refresh the page.",
        values,
      };
    }
    logError("save payment", saved.error);
    return { error: "Something went wrong. Please try again.", values };
  }

  trackServerEvent("slip_submitted", {
    course: course.slug,
    resubmitted: Boolean(pending),
  });
  redirect(`${enrollPath(course.slug)}?submitted=1`);
}

/* -------------------------------------------------------------------------- */
/* Admin                                                                      */
/* -------------------------------------------------------------------------- */

const ALREADY_REVIEWED = "This payment was already reviewed. Refresh the page.";

/** Approve: payment approved, enrollment active for 6 months from now. */
export async function approvePayment(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = reviewSchema.safeParse({
    paymentId: str(formData, "paymentId"),
  });
  if (!parsed.success) return { error: "Invalid payment." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_payment", {
    p_payment_id: parsed.data.paymentId,
  });
  if (error) {
    if (error.code === "P0002") return { error: ALREADY_REVIEWED };
    logError("approve", error);
    return { error: "Could not approve this payment. Please try again." };
  }
  const paymentId = parsed.data.paymentId;
  trackServerEvent("slip_approved", async () => {
    const { data } = await supabase
      .from("payments")
      .select("course:courses(slug)")
      .eq("id", paymentId)
      .maybeSingle();
    return data?.course ? { course: data.course.slug } : null;
  });
  redirect("/admin/payments?reviewed=approved");
}

/** Reject with a reason the student sees. The enrollment stays pending. */
export async function rejectPayment(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const values = {
    paymentId: str(formData, "paymentId"),
    reason: str(formData, "reason"),
    otherReason: str(formData, "otherReason"),
  };
  const parsed = rejectSchema.safeParse(values);
  if (!parsed.success)
    return { fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.rpc("reject_payment", {
    p_payment_id: parsed.data.paymentId,
    p_reason: parsed.data.reason,
  });
  if (error) {
    if (error.code === "P0002") return { error: ALREADY_REVIEWED, values };
    logError("reject", error);
    return {
      error: "Could not reject this payment. Please try again.",
      values,
    };
  }
  redirect("/admin/payments?reviewed=rejected");
}
