import "server-only";

import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { STORAGE_BUCKETS, type Payment, type Profile } from "@/types";

import type { PaymentStatusFilter } from "./constants";

/* -------------------------------------------------------------------------- */
/* Student                                                                    */
/* -------------------------------------------------------------------------- */

/** Course access after approval. "pay" covers first time and after a rejection. */
export type CheckoutState =
  | { kind: "enrolled" }
  | { kind: "slip-received"; payment: Payment }
  | {
      kind: "pay";
      reference: string;
      /** A pending payment the new slip will replace (re-upload). */
      pending: Payment | null;
      /** The latest payment, if it was rejected (shows the reason). */
      rejected: Payment | null;
    };

/**
 * Reference code students write on the slip: course short code + student
 * number, e.g. DSA-10023. The database derives the same value when the
 * payment is saved (payments_guard), so this is display only.
 */
export function paymentReference(shortCode: string, studentNumber: number) {
  return `${shortCode}-${studentNumber}`;
}

/** What the enroll page should show the signed-in student for this course. */
export async function getCheckoutState(
  course: { id: string; short_code: string },
  profile: Profile,
): Promise<CheckoutState> {
  const supabase = await createClient();
  const [{ data: enrolled }, { data: payments }] = await Promise.all([
    supabase.rpc("is_enrolled", { p_course_id: course.id }),
    supabase
      .from("payments")
      .select("*")
      .eq("user_id", profile.id)
      .eq("course_id", course.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  if (enrolled) return { kind: "enrolled" };

  const pending = payments?.find((p) => p.status === "pending") ?? null;
  if (pending?.slip_path) return { kind: "slip-received", payment: pending };

  const latest = payments?.[0];
  return {
    kind: "pay",
    reference:
      pending?.reference_code ??
      paymentReference(course.short_code, profile.student_number),
    pending,
    rejected: latest?.status === "rejected" ? latest : null,
  };
}

export type DashboardCourse = {
  courseId: string;
  title: string;
  slug: string;
  shortCode: string;
  code: string | null;
  symbol: string | null;
  tint: string | null;
  credits: number | null;
  university: string;
  year: number;
  semester: number;
  isPublished: boolean;
  priceLkr: number;
  expiresAt: string | null;
};

export type DashboardPayment = Pick<
  Payment,
  | "id"
  | "status"
  | "reference_code"
  | "amount_lkr"
  | "submitted_at"
  | "created_at"
  | "reject_reason"
> & { course: { title: string; slug: string } };

/**
 * The student's open courses, plus payments that still need attention:
 * the latest payment per course when it is pending or rejected (and the
 * course is not already open).
 */
export async function getMyCoursesAndPayments(userId: string) {
  const supabase = await createClient();
  const [{ data: enrollments }, { data: payments }] = await Promise.all([
    supabase
      .from("enrollments")
      .select(
        "course_id, status, expires_at, courses(title, slug, short_code, code, symbol, tint, credits, university, year, semester, is_published, price_lkr)",
      )
      .eq("user_id", userId),
    supabase
      .from("payments")
      .select(
        "id, course_id, status, reference_code, amount_lkr, submitted_at, created_at, reject_reason, courses(title, slug)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const now = Date.now();
  const open = new Set<string>();
  const courses: DashboardCourse[] = [];
  /** Access ended (a renewal payment resets the enrollment to pending). */
  const ended: DashboardCourse[] = [];
  for (const e of enrollments ?? []) {
    if (!e.courses) continue;
    const timeLeft = !e.expires_at || Date.parse(e.expires_at) > now;
    if (e.status === "expired" || (e.status === "active" && !timeLeft)) {
      ended.push({
        courseId: e.course_id,
        title: e.courses.title,
        slug: e.courses.slug,
        shortCode: e.courses.short_code,
        code: e.courses.code,
        symbol: e.courses.symbol,
        tint: e.courses.tint,
        credits: e.courses.credits,
        university: e.courses.university,
        year: e.courses.year,
        semester: e.courses.semester,
        isPublished: e.courses.is_published,
        priceLkr: e.courses.price_lkr,
        expiresAt: e.expires_at,
      });
      continue;
    }
    if (e.status !== "active") continue;
    open.add(e.course_id);
    courses.push({
      courseId: e.course_id,
      title: e.courses.title,
      slug: e.courses.slug,
      shortCode: e.courses.short_code,
      code: e.courses.code,
      symbol: e.courses.symbol,
      tint: e.courses.tint,
      credits: e.courses.credits,
      university: e.courses.university,
      year: e.courses.year,
      semester: e.courses.semester,
      isPublished: e.courses.is_published,
      priceLkr: e.courses.price_lkr,
      expiresAt: e.expires_at,
    });
  }

  const seen = new Set<string>();
  const updates: DashboardPayment[] = [];
  for (const p of payments ?? []) {
    if (seen.has(p.course_id)) continue; // only the latest per course
    seen.add(p.course_id);
    if (open.has(p.course_id) || p.status === "approved" || !p.courses)
      continue;
    updates.push({
      id: p.id,
      status: p.status,
      reference_code: p.reference_code,
      amount_lkr: p.amount_lkr,
      submitted_at: p.submitted_at,
      created_at: p.created_at,
      reject_reason: p.reject_reason,
      course: { title: p.courses.title, slug: p.courses.slug },
    });
  }
  return { courses, ended, updates };
}

/**
 * Admins can open every course (published or draft) without enrolling, so
 * their dashboard lists all of them. RLS returns drafts to admins only.
 */
export async function getAllCoursesForAdmin(): Promise<DashboardCourse[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select(
      "id, title, slug, short_code, code, symbol, tint, credits, university, year, semester, is_published, price_lkr",
    );
  return (data ?? []).map((c) => ({
    courseId: c.id,
    title: c.title,
    slug: c.slug,
    shortCode: c.short_code,
    code: c.code,
    symbol: c.symbol,
    tint: c.tint,
    credits: c.credits,
    university: c.university,
    year: c.year,
    semester: c.semester,
    isPublished: c.is_published,
    priceLkr: c.price_lkr,
    expiresAt: null,
  }));
}

/**
 * Admin dashboard: students with access right now, per course id. Admins can
 * read every enrollment (RLS); for anyone else this returns only their own.
 */
export async function getActiveStudentCounts(): Promise<
  Record<string, number>
> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("enrollments")
    .select("course_id")
    .eq("status", "active")
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);
  const counts: Record<string, number> = {};
  for (const e of data ?? [])
    counts[e.course_id] = (counts[e.course_id] ?? 0) + 1;
  return counts;
}

/* -------------------------------------------------------------------------- */
/* Admin                                                                      */
/* -------------------------------------------------------------------------- */

const LIST_COLUMNS =
  "id, status, reference_code, amount_lkr, deposited_amount_lkr, submitted_at, created_at, student:profiles!payments_user_id_fkey(full_name, phone), course:courses(title, short_code)";

/** Payments for the admin table. Pending: oldest first (a review queue). */
export async function getAdminPayments(filter: PaymentStatusFilter) {
  await requireAdmin();
  const supabase = await createClient();
  let query = supabase.from("payments").select(LIST_COLUMNS).limit(300);
  if (filter === "all") {
    // Enum order is pending, approved, rejected: pending first.
    query = query
      .order("status", { ascending: true })
      .order("created_at", { ascending: false });
  } else {
    query = query
      .eq("status", filter)
      .order("created_at", { ascending: filter !== "pending" });
  }
  const { data, error } = await query;
  if (error) throw new Error(`Could not load payments: ${error.message}`);
  return data;
}

export type AdminPaymentRow = Awaited<
  ReturnType<typeof getAdminPayments>
>[number];

export async function getPaymentCounts() {
  await requireAdmin();
  const supabase = await createClient();
  const count = async (status: Payment["status"]) => {
    const { count } = await supabase
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("status", status);
    return count ?? 0;
  };
  const [pending, approved, rejected] = await Promise.all([
    count("pending"),
    count("approved"),
    count("rejected"),
  ]);
  return { pending, approved, rejected, all: pending + approved + rejected };
}

const SLIP_URL_SECONDS = 5 * 60;

/** One payment with everything the review panel shows, or null. */
export async function getPaymentForReview(paymentId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: payment } = await supabase
    .from("payments")
    .select(
      "*, student:profiles!payments_user_id_fkey(full_name, phone, university, degree_programme, student_number), course:courses(title, slug, short_code, price_lkr), reviewer:profiles!payments_reviewed_by_fkey(full_name)",
    )
    .eq("id", paymentId)
    .maybeSingle();
  if (!payment) return null;

  const [{ data: enrollment }, slipUrl] = await Promise.all([
    supabase
      .from("enrollments")
      .select("status, expires_at")
      .eq("user_id", payment.user_id)
      .eq("course_id", payment.course_id)
      .maybeSingle(),
    payment.slip_path
      ? supabase.storage
          .from(STORAGE_BUCKETS.paymentSlips)
          .createSignedUrl(payment.slip_path, SLIP_URL_SECONDS)
          .then(({ data }) => data?.signedUrl ?? null)
      : Promise.resolve(null),
  ]);

  return {
    payment,
    enrollment,
    slip: payment.slip_path
      ? {
          url: slipUrl,
          isPdf: payment.slip_path.toLowerCase().endsWith(".pdf"),
          expiresInMinutes: SLIP_URL_SECONDS / 60,
        }
      : null,
  };
}

export type PaymentReview = NonNullable<
  Awaited<ReturnType<typeof getPaymentForReview>>
>;
