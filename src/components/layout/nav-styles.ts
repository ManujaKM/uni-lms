import { cn } from "@/lib/utils";

/** Gold underline under the current page's link. */
export const navLinkClass = cn(
  "relative inline-flex min-h-11 items-center gap-1 rounded-lg px-4 text-base font-medium text-muted-foreground transition-colors duration-150 hover:bg-primary-soft hover:text-primary-hover",
  "after:pointer-events-none after:absolute after:inset-x-4 after:bottom-1 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform after:duration-200 data-active:text-foreground data-active:after:scale-x-100",
  "on-hero:text-white/90 on-hero:hover:bg-white/10 on-hero:hover:text-white on-hero:data-active:text-white",
);
