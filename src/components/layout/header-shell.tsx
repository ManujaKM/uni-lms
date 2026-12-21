"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** Sticky header: blends into the page at the top, white with a border once scrolled. */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      data-scrolled={scrolled || undefined}
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200",
        scrolled
          ? "border-border bg-surface/95 shadow-[0_1px_8px_rgb(14_21_48/0.05)] backdrop-blur supports-backdrop-filter:bg-surface/85"
          : "border-transparent bg-background",
      )}
    >
      {children}
    </header>
  );
}
