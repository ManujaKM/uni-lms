import type { Database } from "./database";

export type { Database, Json } from "./database";

type PublicSchema = Database["public"];

/** Row type of a table, e.g. `Tables<"courses">`. */
export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];
export type Enums<T extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][T];

// Table rows
export type Profile = Tables<"profiles">;
export type Course = Tables<"courses">;
export type Section = Tables<"sections">;
export type Lesson = Tables<"lessons">;
export type Enrollment = Tables<"enrollments">;
export type Payment = Tables<"payments">;
export type Announcement = Tables<"announcements">;
export type LessonProgress = Tables<"lesson_progress">;

/** One row of get_course_outline(): public titles only, no secret columns. */
export type CourseOutlineRow =
  PublicSchema["Functions"]["get_course_outline"]["Returns"][number];

/** Public lesson counts for a course (from its outline), for course cards. */
export type CourseStats = {
  lessons: number;
  live: number;
  freePreviews: number;
};

// Enums
export type UserRole = Enums<"user_role">;
export type LessonType = Enums<"lesson_type">;
export type EnrollmentStatus = Enums<"enrollment_status">;
export type PaymentMethod = Enums<"payment_method">;
export type PaymentStatus = Enums<"payment_status">;
export type DepositMethod = Enums<"deposit_method">;

/** Storage buckets (both private). */
export const STORAGE_BUCKETS = {
  paymentSlips: "payment-slips", // <user_id>/<filename>
  lessonFiles: "lesson-files", // <course_id>/<filename>, matches lessons.file_path
} as const;
