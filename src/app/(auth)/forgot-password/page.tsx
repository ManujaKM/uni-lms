import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/auth-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";
import { authErrorMessage } from "@/lib/auth/constants";

export const metadata: Metadata = { title: "Forgot password" };

async function ForgotFields({ searchParams }: PageProps<"/forgot-password">) {
  const { error } = await searchParams;
  return (
    <ForgotPasswordForm
      error={authErrorMessage(Array.isArray(error) ? error[0] : error)}
    />
  );
}

export default function ForgotPasswordPage(
  props: PageProps<"/forgot-password">,
) {
  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we'll send you a link to set a new one."
      footer={
        <Link
          href="/login"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Back to log in
        </Link>
      }
    >
      <Suspense fallback={<Skeleton className="h-[132px] w-full" />}>
        <ForgotFields {...props} />
      </Suspense>
    </AuthCard>
  );
}
