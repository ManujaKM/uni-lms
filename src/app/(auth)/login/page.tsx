import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard, AuthFormSkeleton } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/auth-forms";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";
import { authErrorMessage, safeNext } from "@/lib/auth/constants";

export const metadata: Metadata = { title: "Log in" };

const MESSAGES: Record<string, string> = {
  "password-updated": "Your password was updated. Please log in.",
};

async function LoginFields({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const next = safeNext(one(params.next));
  const message = one(params.message);

  return (
    <>
      <GoogleButton next={next} />
      <OrDivider />
      <LoginForm
        next={next}
        error={authErrorMessage(one(params.error))}
        message={message ? MESSAGES[message] : undefined}
      />
    </>
  );
}

// The card is static; only the form waits for the URL (?next, ?error).
export default function LoginPage(props: PageProps<"/login">) {
  return (
    <AuthCard
      title="Log in"
      description="Welcome back. Log in to continue learning."
      footer={
        <p>
          New here?{" "}
          <Link
            href="/signup"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <Suspense fallback={<AuthFormSkeleton google />}>
        <LoginFields {...props} />
      </Suspense>
    </AuthCard>
  );
}
