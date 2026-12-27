"use client";

import "./globals.css";

import { useEffect } from "react";

import { brand } from "@/config/brand";
import { captureClientError } from "@/lib/monitoring/capture-client";

/** Replaces the root layout when it fails, so it brings its own html/body. */
export default function GlobalError({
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

  return (
    <html lang="en">
      <body className="bg-background font-sans text-foreground antialiased">
        <main className="mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center px-4 text-center">
          <p className="text-sm font-semibold tracking-widest text-primary uppercase">
            {brand.name}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Something went wrong
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-8 inline-flex h-12 items-center rounded-lg bg-primary px-6 font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
