import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { buttonVariants } from "@/components/ui/button";
import { getAuthUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Set a new password" };

// Reached from the password reset email: /auth/callback (or /auth/confirm)
// signs the user in first, then redirects here.
async function ResetContent() {
  const user = await getAuthUser();

  if (!user) {
    return (
      <AuthCard
        title="Link expired"
        description="Your password reset link is invalid or has expired."
      >
        <Link
          href="/forgot-password"
          className={cn(buttonVariants(), "h-11 w-full text-base")}
        >
          Request a new link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Set a new password"
      description={user.email ? `For ${user.email}` : undefined}
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ResetContent />
    </Suspense>
  );
}
