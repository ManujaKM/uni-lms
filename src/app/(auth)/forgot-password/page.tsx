import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";
import { authErrorMessage } from "@/lib/auth/constants";

export const metadata: Metadata = { title: "Forgot password" };

async function ForgotContent({ searchParams }: PageProps<"/forgot-password">) {
  const { error } = await searchParams;
  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we'll send you a link to set a new one."
      footer={
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Back to log in
        </Link>
      }
    >
      <ForgotPasswordForm
        error={authErrorMessage(Array.isArray(error) ? error[0] : error)}
      />
    </AuthCard>
  );
}

export default function ForgotPasswordPage(
  props: PageProps<"/forgot-password">,
) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ForgotContent {...props} />
    </Suspense>
  );
}
