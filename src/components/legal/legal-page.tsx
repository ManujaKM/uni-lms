import type * as React from "react";

/** Shared layout for the Terms, Privacy and Refund policy pages. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <h1 className="text-title">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated {updated}
      </p>
      {/* TODO: replace this draft with your reviewed policy text, then remove this notice. */}
      <p className="mt-6 rounded-lg border border-warning/30 bg-warning-soft px-4 py-4 text-base text-warning">
        This page is a draft and will be finalised before launch. Questions?
        Message us on WhatsApp.
      </p>
      <div className="mt-8 flex flex-col gap-4 text-base text-foreground/90 [&_h2]:mt-6 [&_h2]:font-heading [&_h2]:text-h3 [&_h2]:font-semibold [&_li]:ml-6 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
        {children}
      </div>
    </div>
  );
}
