import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/auth-forms";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";
import { authErrorMessage, safeNext } from "@/lib/auth/constants";

export const metadata: Metadata = { title: "Log in" };

const MESSAGES: Record<string, string> = {
  "password-updated": "Your password was updated. Please log in.",
};

async function LoginContent({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const next = safeNext(one(params.next));
  const message = one(params.message);

  return (
    <AuthCard
      title="Log in"
      description="Welcome back. Log in to continue learning."
      footer={
        <p>
          New here?{" "}
          <Link
            href="/signup"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <GoogleButton next={next} />
      <OrDivider />
      <LoginForm
        next={next}
        error={authErrorMessage(one(params.error))}
        message={message ? MESSAGES[message] : undefined}
      />
    </AuthCard>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <LoginContent {...props} />
    </Suspense>
  );
}
