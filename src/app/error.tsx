"use client";

import Link from "next/link";
import { useEffect } from "react";

import { StatusPage } from "@/components/feedback/status-page";
import { Button, buttonVariants } from "@/components/ui/button";
import { captureClientError } from "@/lib/monitoring/capture-client";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
    captureClientError(error);
  }, [error]);
  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : "";

  return (
    <StatusPage
      code="Something went wrong"
      title="This page didn't load"
      description="It's usually a weak connection. Check your mobile data or Wi-Fi and try again."
      actions={
        <>
          <Button size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Go to home
          </Link>
        </>
      }
      footnote={digest ? <>Error code: {digest}</> : undefined}
    />
  );
}
