import type { Metadata } from "next";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-sm px-4 py-12">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Login
      </h1>
      <p className="mt-2 text-muted-foreground">Sign in is coming soon.</p>
    </section>
  );
}
