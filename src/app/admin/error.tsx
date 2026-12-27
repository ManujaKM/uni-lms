"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { captureClientError } from "@/lib/monitoring/capture-client";

export default function AdminError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    captureClientError(error);
  }, [error]);
  return (
    <div className="grid max-w-md gap-4 pt-6">
      <h1 className="font-heading text-xl font-semibold text-foreground">
        Something went wrong
      </h1>
      <p className="text-sm text-muted-foreground">
        The admin page could not load. Check your connection and try again.
      </p>
      <Button onClick={() => retry()} className="w-fit px-4">
        Try again
      </Button>
    </div>
  );
}
