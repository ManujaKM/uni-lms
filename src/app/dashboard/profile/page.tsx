import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ProfileForm } from "@/components/auth/auth-forms";
import {
  displayPhone,
  programmeFormValues,
  UNIVERSITIES,
} from "@/lib/auth/constants";
import { getAuthUser, getProfile } from "@/lib/auth/session";

export const metadata: Metadata = { title: "My profile" };

// The dashboard layout already requires a signed-in user with a complete profile.
async function Profile() {
  const [user, profile] = await Promise.all([getAuthUser(), getProfile()]);
  const university = (UNIVERSITIES as readonly string[]).includes(
    profile?.university ?? "",
  )
    ? (profile?.university ?? undefined)
    : undefined;
  return (
    <>
      <dl className="grid gap-3 rounded-xl border bg-muted/40 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Email</dt>
          <dd className="font-medium break-all">{user?.email ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Student number</dt>
          <dd className="font-medium">{profile?.student_number}</dd>
        </div>
      </dl>
      <ProfileForm
        defaults={{
          fullName: profile?.full_name ?? undefined,
          phone: displayPhone(profile?.phone) || undefined,
          university,
          ...programmeFormValues(university, profile?.degree_programme),
        }}
      />
      <p className="text-sm text-muted-foreground">
        Want a new password?{" "}
        <Link
          href="/reset-password"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Change password
        </Link>
      </p>
    </>
  );
}

export default function ProfilePage() {
  return (
    <section className="mx-auto grid w-full max-w-2xl gap-5 px-4 py-6 sm:py-10">
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 items-center gap-1 justify-self-start text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Dashboard
      </Link>
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        My profile
      </h1>
      <Suspense
        fallback={<div className="h-80 animate-pulse rounded-xl bg-muted" />}
      >
        <Profile />
      </Suspense>
    </section>
  );
}
