"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import type { MenuGroup } from "@/lib/courses/menu";
import { cn } from "@/lib/utils";

import { navLinkClass } from "./nav-styles";

/**
 * Desktop "Courses" mega-menu: a disclosure button (click, or hover with a
 * pointer) that opens a full-width panel with one column per year · semester.
 * Escape or clicking outside closes it and returns focus to the button.
 */
export function CoursesMenu({
  groups,
  active,
}: {
  groups: MenuGroup[];
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const hover = (next: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(
      () => setOpen(next),
      next ? 80 : 180,
    );
  };

  const columns = groups.slice(0, 4);

  return (
    <div
      ref={root}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        data-active={active ? "" : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn(navLinkClass, "cursor-pointer")}
      >
        Courses
        <ChevronDown
          aria-hidden
          className={cn(
            "size-4 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        id={id}
        hidden={!open}
        className="absolute inset-x-0 top-full border-y bg-surface text-foreground shadow-lift"
      >
        <div className="mx-auto max-w-page px-6 py-8">
          {columns.length === 0 ? (
            <p className="text-muted-foreground">
              New courses are coming soon.
            </p>
          ) : (
            <div
              className="grid gap-8"
              style={{
                gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
              }}
            >
              {columns.map((g) => (
                <section key={g.key} aria-labelledby={`${id}-${g.key}`}>
                  <h2
                    id={`${id}-${g.key}`}
                    className="font-sans text-sm font-semibold tracking-wide text-muted-foreground uppercase"
                  >
                    {g.label}
                  </h2>
                  <ul className="mt-4 flex flex-col gap-1">
                    {g.items.map((c) => (
                      <li key={c.href}>
                        <Link
                          href={c.href}
                          onClick={() => setOpen(false)}
                          className="-mx-2 flex min-h-11 flex-col justify-center rounded-lg px-2 py-1 hover:bg-primary-soft"
                        >
                          <span className="text-sm font-semibold text-primary">
                            {c.code ?? c.university}
                          </span>
                          <span className="line-clamp-1 text-sm text-foreground">
                            {c.title}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {g.total > g.items.length && (
                    <Link
                      href={g.href}
                      onClick={() => setOpen(false)}
                      className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline"
                    >
                      All {g.total} in {g.label}
                    </Link>
                  )}
                </section>
              ))}
            </div>
          )}
          <div className="mt-8 flex justify-end border-t pt-4">
            <Link
              href="/courses"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-semibold text-primary hover:bg-primary-soft"
            >
              View all courses
              <ArrowRight aria-hidden className="size-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
