"use client";

import { ChevronDownIcon } from "lucide-react";
import { useId, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Announcements beside the courses. Desktop: always open and sticky. Phones:
 * below the courses, collapsed behind a button so courses come first.
 */
export function AnnouncementsPanel({
  count,
  newCount,
  children,
}: {
  count: number;
  newCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <aside
      aria-labelledby={`${id}-heading`}
      className="grid content-start gap-4 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pb-1"
    >
      <h2
        id={`${id}-heading`}
        className="hidden font-heading text-lg font-semibold text-foreground lg:block"
      >
        Announcements
      </h2>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-12 w-full items-center justify-between gap-4 rounded-card border bg-surface px-4 py-2 text-left shadow-card lg:hidden"
      >
        <span className="flex items-center gap-2 font-heading font-semibold text-foreground">
          Announcements
          <span className="text-sm font-normal text-muted-foreground">
            ({count})
          </span>
          {newCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-1 text-sm font-semibold text-primary-foreground">
              {newCount} new
            </span>
          )}
        </span>
        <ChevronDownIcon
          aria-hidden
          className={cn(
            "size-5 text-muted-foreground transition-transform duration-150",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        id={`${id}-panel`}
        className={cn(open ? "block" : "hidden", "lg:block")}
      >
        {children}
      </div>
    </aside>
  );
}
