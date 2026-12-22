import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { CompleteProfileForm } from "@/components/auth/auth-forms";
import {
  programmeFormValues,
  safeNext,
  UNIVERSITIES,
} from "@/lib/auth/constants";
import { getProfile, isProfileComplete, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Complete your profile" };

// Google sign-ups don't give us a phone number, university or degree programme,
// so we ask here. Older accounts without a programme are sent here too.
async function CompleteProfileContent({
  searchParams,
}: PageProps<"/complete-profile">) {
  const { next: nextParam } = await searchParams;
  const next = safeNext(typeof nextParam === "string" ? nextParam : null);
  await requireUser("/complete-profile");
  const profile = await getProfile();
  if (profile && isProfileComplete(profile)) redirect(next);

  const university = (UNIVERSITIES as readonly string[]).includes(
    profile?.university ?? "",
  )
    ? (profile?.university ?? undefined)
    : undefined;
  return (
    <AuthCard
      title="Complete your profile"
      description="Just a few details so we can show you the right courses."
    >
      <CompleteProfileForm
        next={next}
        defaults={{
          fullName: profile?.full_name ?? undefined,
          phone: profile?.phone ?? undefined,
          university,
          ...programmeFormValues(university, profile?.degree_programme),
        }}
      />
    </AuthCard>
  );
}

export default function CompleteProfilePage(
  props: PageProps<"/complete-profile">,
) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <CompleteProfileContent {...props} />
    </Suspense>
  );
}
