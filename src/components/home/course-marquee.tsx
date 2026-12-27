import { PauseIcon, PlayIcon } from "lucide-react";

import { getPublishedCourses } from "@/lib/courses/queries";

/** Enough items that one copy is wider than a desktop screen. */
const MIN_ITEMS = 12;
/** Seconds per item: a slow, readable pace. */
const SECONDS_PER_ITEM = 3.5;

/**
 * Endless scroll of published course codes and names. Pauses on hover and
 * with its pause button (WCAG 2.2.2, no JavaScript needed); static and
 * scrollable for reduced motion. Reads the cached catalogue.
 */
export async function CourseMarquee({ band }: { band?: "a" | "b" }) {
  const courses = await getPublishedCourses({});
  if (courses.length === 0) return null;
  const labels = courses.map((c) => ({
    id: c.id,
    code: c.code ?? c.short_code,
    title: c.title,
  }));
  const loop: typeof labels = [];
  while (loop.length < MIN_ITEMS) loop.push(...labels);
  const duration = `${Math.round(loop.length * SECONDS_PER_ITEM)}s`;

  return (
    <section
      aria-label="Courses on Modulo"
      data-band={band}
      className="group/marquee relative"
    >
      <input
        type="checkbox"
        id="marquee-pause"
        className="peer sr-only"
        aria-label="Pause the moving course list"
      />
      <div className="overflow-hidden py-4 motion-reduce:overflow-x-auto">
        <div
          className="flex w-max group-hover/marquee:[animation-play-state:paused] motion-safe:animate-marquee [.peer:checked~div_&]:[animation-play-state:paused]"
          style={{ animationDuration: duration }}
        >
          <MarqueeRow items={loop} unique={labels.length} />
          <MarqueeRow items={loop} unique={0} hidden />
        </div>
      </div>
      <label
        htmlFor="marquee-pause"
        className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-surface text-muted-foreground shadow-card peer-focus-visible:ring-3 peer-focus-visible:ring-primary/40 hover:text-foreground motion-reduce:hidden sm:right-4 sm:size-9"
      >
        <PauseIcon
          aria-hidden
          className="size-4 [.peer:checked~label_&]:hidden"
        />
        <PlayIcon
          aria-hidden
          className="hidden size-4 [.peer:checked~label_&]:block"
        />
      </label>
    </section>
  );
}

function MarqueeRow({
  items,
  unique,
  hidden,
}: {
  items: { id: string; code: string; title: string }[];
  /** Items after this many are repeats, hidden from screen readers. */
  unique: number;
  hidden?: boolean;
}) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className={
        hidden
          ? "flex shrink-0 items-center motion-reduce:hidden"
          : "flex shrink-0 items-center"
      }
    >
      {items.map((c, i) => (
        <li
          // The same course repeats to fill the row.
          key={`${c.id}-${i}`}
          aria-hidden={(!hidden && i >= unique) || undefined}
          className="flex items-center gap-4 pr-4 whitespace-nowrap"
        >
          <span className="font-heading text-sm font-bold text-primary">
            {c.code}
          </span>
          <span className="text-sm font-medium text-foreground">{c.title}</span>
          <span aria-hidden className="ml-4 size-1.5 rounded-full bg-gold" />
        </li>
      ))}
    </ul>
  );
}
