import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        Admin
      </h1>
      <p className="mt-1 text-muted-foreground">
        Course editor, payments and announcements are coming in the next steps.
      </p>
    </section>
  );
}
