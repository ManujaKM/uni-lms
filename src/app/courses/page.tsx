import type { Metadata } from "next";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Courses
      </h1>
      <p className="mt-2 text-muted-foreground">
        Course listings are coming soon.
      </p>
    </section>
  );
}
