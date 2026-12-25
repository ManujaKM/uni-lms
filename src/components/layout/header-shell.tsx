"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const SCROLL_THRESHOLD = 40;

/**
 * Sticky header: blends into the page at the top, white with a shadow once
 * scrolled 40px. On pages whose hero has `data-header-overlay` it is
 * transparent with white text until then (globals.css, `on-hero:` variant).
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      data-site-header
      data-scrolled={scrolled || undefined}
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200",
        scrolled
          ? "border-border bg-surface/95 shadow-[0_2px_12px_rgb(11_21_51/0.08)] backdrop-blur supports-backdrop-filter:bg-surface/85"
          : "border-transparent bg-background",
      )}
    >
      {children}
    </header>
  );
}
