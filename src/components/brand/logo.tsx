import Link from "next/link";

import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

type LogoVariant = "full" | "mark" | "white";

/**
 * The Modulo mark: a navy rounded square with a white "M" and a small gold
 * "%" accent (the modulo operator). Shapes only use brand colours; the letters use
 * Space Grotesk, loaded by next/font in the root layout.
 */
export function LogoMark({
  className,
  inverted = false,
  overlayAware = false,
}: {
  className?: string;
  /** White square with a primary "M", for dark backgrounds. */
  inverted?: boolean;
  /** Switch to the inverted colours while the header is over a dark hero. */
  overlayAware?: boolean;
}) {
  const square = inverted
    ? "fill-white"
    : overlayAware
      ? "fill-primary on-hero:fill-white"
      : "fill-primary";
  const letter = inverted
    ? "fill-primary"
    : overlayAware
      ? "fill-white on-hero:fill-primary"
      : "fill-white";
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden
      focusable="false"
      className={cn("size-9 shrink-0", className)}
    >
      <rect width="40" height="40" rx="11" className={square} />
      <text
        x="18.5"
        y="29"
        textAnchor="middle"
        fontSize="23"
        fontWeight="700"
        className={letter}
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
        className="fill-gold"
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
  overlayAware = false,
}: {
  variant?: LogoVariant;
  /** In the site header: white while it sits over a dark hero. */
  overlayAware?: boolean;
  /** Wrap in a link (e.g. "/"). */
  href?: string;
  className?: string;
  markClassName?: string;
}) {
  const content = (
    <>
      <LogoMark
        className={markClassName}
        inverted={variant === "white"}
        overlayAware={overlayAware}
      />
      {variant !== "mark" && (
        <span
          className={cn(
            "font-heading text-h3 leading-none font-bold tracking-tight",
            variant === "white" ? "text-white" : "text-foreground",
            overlayAware && variant !== "white" && "on-hero:text-white",
          )}
        >
          {brand.name}
        </span>
      )}
    </>
  );
  const classes = cn("inline-flex items-center gap-2", className);

  if (href) {
    return (
      <Link
        href={href}
        aria-label={`${brand.name} home`}
        className={cn(
          classes,
          "rounded-lg focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none",
          overlayAware && "on-hero:focus-visible:ring-white/60",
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
