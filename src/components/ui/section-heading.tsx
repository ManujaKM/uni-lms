import type * as React from "react";

import { cn } from "@/lib/utils";

/** Small gold eyebrow pill + h2 + optional intro, centred by default. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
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
        "flex max-w-2xl flex-col gap-4",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      {eyebrow && <p className={eyebrowClass(tone)}>{eyebrow}</p>}
      <h2
        id={id}
        className={`text-title ${tone === "dark" ? "text-white" : "text-foreground"}`}
      >
        {title}
      </h2>
      {description && (
        <p
          // Plain string: cn() would drop text-lead next to a text colour.
          className={`text-lead ${tone === "dark" ? "text-on-dark" : "text-muted-foreground"}`}
        >
          {description}
        </p>
      )}
      {children}
    </div>
  );
}

/** Gold eyebrow pill (dark gold text on soft gold: 6.1:1; gold on ink: 10:1). */
export function eyebrowClass(tone: "light" | "dark" = "light") {
  return cn(
    "inline-flex w-fit items-center rounded-full px-4 py-1 text-sm font-semibold tracking-wide uppercase",
    tone === "dark"
      ? "bg-gold/15 text-gold ring-1 ring-gold/30"
      : "bg-gold-soft text-gold-foreground",
  );
}
