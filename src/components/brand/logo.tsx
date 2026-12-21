import Link from "next/link";

import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

type LogoVariant = "full" | "mark" | "white";

/**
 * The Modulo mark: a primary rounded square with a bold "M" and a small "%"
 * accent (the modulo operator). Shapes only use brand colours; the letters use
 * Space Grotesk, loaded by next/font in the root layout.
 */
export function LogoMark({
  className,
  inverted = false,
}: {
  className?: string;
  /** White square with a primary "M", for dark backgrounds. */
  inverted?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden
      focusable="false"
      className={cn("size-9 shrink-0", className)}
    >
      <rect
        width="40"
        height="40"
        rx="11"
        className={inverted ? "fill-white" : "fill-primary"}
      />
      <text
        x="18.5"
        y="29"
        textAnchor="middle"
        fontSize="23"
        fontWeight="700"
        className={inverted ? "fill-primary" : "fill-white"}
        style={{ fontFamily: "var(--font-space-grotesk)" }}
      >
        M
      </text>
      <text
        x="32.5"
        y="14"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="700"
        className={inverted ? "fill-primary/55" : "fill-[#B7C4FF]"}
        style={{ fontFamily: "var(--font-space-grotesk)" }}
      >
        %
      </text>
    </svg>
  );
}

export function Logo({
  variant = "full",
  href,
  className,
  markClassName,
}: {
  variant?: LogoVariant;
  /** Wrap in a link (e.g. "/"). */
  href?: string;
  className?: string;
  markClassName?: string;
}) {
  const content = (
    <>
      <LogoMark className={markClassName} inverted={variant === "white"} />
      {variant !== "mark" && (
        <span
          className={cn(
            "font-heading text-[22px] leading-none font-bold tracking-tight",
            variant === "white" ? "text-white" : "text-ink",
          )}
        >
          {brand.name}
        </span>
      )}
    </>
  );
  const classes = cn("inline-flex items-center gap-2.5", className);

  if (href) {
    return (
      <Link
        href={href}
        aria-label={`${brand.name} home`}
        className={cn(
          classes,
          "rounded-lg focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none",
        )}
      >
        {content}
      </Link>
    );
  }
  return (
    <span
      className={classes}
      aria-label={variant === "mark" ? brand.name : undefined}
    >
      {content}
    </span>
  );
}
