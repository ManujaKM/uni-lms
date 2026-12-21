import type * as React from "react";

import { cn } from "@/lib/utils";

/** Eyebrow + h2 + optional intro, used at the top of page sections. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  id,
  className,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  /** "dark" for sections on the ink background. */
  tone?: "light" | "dark";
  id?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex max-w-2xl flex-col gap-3",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "text-sm font-semibold tracking-wide uppercase",
            tone === "dark" ? "text-[#AFC0FF]" : "text-primary",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={`text-title ${tone === "dark" ? "text-white" : "text-ink"}`}
      >
        {title}
      </h2>
      {description && (
        <p
          // Plain string: cn() would drop text-lead next to a text colour.
          className={`text-lead ${tone === "dark" ? "text-white/75" : "text-muted-foreground"}`}
        >
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
