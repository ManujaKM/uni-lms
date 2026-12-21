import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { CompleteProfileForm } from "@/components/auth/auth-forms";
import { UNIVERSITIES } from "@/lib/auth/constants";
import { getProfile, isProfileComplete, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Complete your profile" };

// Google sign-ups don't give us a phone number or university, so we ask here.
async function CompleteProfileContent() {
  await requireUser("/complete-profile");
  const profile = await getProfile();
  if (profile && isProfileComplete(profile)) redirect("/dashboard");

  const university = profile?.university ?? undefined;
  return (
    <AuthCard
      title="Complete your profile"
      description="Just a few details so we can show you the right courses."
    >
      <CompleteProfileForm
        defaults={{
          fullName: profile?.full_name ?? undefined,
          phone: profile?.phone ?? undefined,
          university: (UNIVERSITIES as readonly string[]).includes(
            university ?? "",
          )
            ? university
            : undefined,
        }}
      />
    </AuthCard>
  );
}

export default function CompleteProfilePage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <CompleteProfileContent />
    </Suspense>
  );
}
