"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Phones: a swipeable row (scroll-snap) with dots under it. From `sm` up it is
 * a plain 2–3 column grid and the dots hide. Items are server-rendered cards.
 */
export function FeaturedCarousel({
  items,
  labels,
}: {
  items: React.ReactNode[];
  /** Accessible name per item, for the dot buttons. */
  labels: string[];
}) {
  const list = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const children = [...el.children] as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting)
            setCurrent(children.indexOf(e.target as HTMLElement));
        }
      },
      { root: el, threshold: 0.6 },
    );
    children.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [items.length]);

  const goTo = (i: number) => {
    const el = list.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  return (
    <div>
      <ul
        ref={list}
        className="-mx-4 scrollbar-none flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
      >
        {items.map((item, i) => (
          <li
            key={labels[i] ?? i}
            className="flex w-[85%] shrink-0 snap-center sm:w-auto"
          >
            {item}
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <div className="mt-2 flex justify-center sm:hidden">
          {items.map((_, i) => (
            <button
              key={labels[i] ?? i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${labels[i] ?? `course ${i + 1}`}`}
              aria-current={i === current ? "true" : undefined}
              className="flex size-11 cursor-pointer items-center justify-center"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-all duration-200",
                  i === current ? "w-6 bg-primary" : "w-2 bg-input",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
