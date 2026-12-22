/**
 * Custom analytics events (Vercel Web Analytics). Properties are never personal
 * data: no names, emails, phone numbers, bank details or user ids. Course slugs,
 * lesson types and university names are fine.
 */
export type AnalyticsEvents = {
  signup_completed: { method: "email" | "google"; university: string };
  course_viewed: { course: string };
  enroll_started: { course: string };
  slip_submitted: { course: string; resubmitted: boolean };
  slip_approved: { course: string };
  lesson_started: { course: string; type: string };
  lesson_completed: { course: string; type: string };
};

export type AnalyticsEventName = keyof AnalyticsEvents;
