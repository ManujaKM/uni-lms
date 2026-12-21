import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { FormAlert } from "@/components/auth/form-parts";
import { buttonVariants } from "@/components/ui/button";
import { getProfile } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

const MESSAGES: Record<string, string> = {
  "password-updated": "Your password was updated.",
};

async function DashboardContent({ searchParams }: PageProps<"/dashboard">) {
  const [profile, params] = await Promise.all([getProfile(), searchParams]);
  const message =
    typeof params.message === "string" ? MESSAGES[params.message] : undefined;
  const firstName = profile?.full_name?.split(" ")[0];

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6">
      {message && <FormAlert message={message} />}
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Hi{firstName ? `, ${firstName}` : ""} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">{profile?.university}</p>
      </div>
      <div className="rounded-xl border p-6">
        <h2 className="font-medium">My courses</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          You haven&apos;t enrolled in any courses yet.
        </p>
        <Link href="/courses" className={`${buttonVariants()} mt-4 h-11 px-4`}>
          Browse courses
        </Link>
      </div>
    </section>
  );
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <Suspense>
      <DashboardContent {...props} />
    </Suspense>
  );
}
