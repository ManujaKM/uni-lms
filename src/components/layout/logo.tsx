import Link from "next/link";

import { siteConfig } from "@/lib/site";

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight"
    >
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
      >
        {siteConfig.name.replace(/[^A-Za-z]/g, "").charAt(0) || "U"}
      </span>
      <span>{siteConfig.name}</span>
    </Link>
  );
}
