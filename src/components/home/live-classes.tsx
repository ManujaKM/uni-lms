import { CalendarClock, Lock } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getUpcomingLiveClasses } from "@/lib/courses/queries";

const DAY = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo",
  weekday: "short",
  day: "numeric",
  month: "short",
});
const TIME = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/**
 * Next 3 live lessons (public parts only: no join links). Hidden when none are
 * scheduled. Times are shown in Sri Lanka time.
 */
export async function LiveClasses({
  className,
  band,
}: {
  className?: string;
  /** Home page band chain (alternating background, globals.css). */
  band?: "a" | "b";
}) {
  const classes = await getUpcomingLiveClasses(3);
  if (classes.length === 0) return null;
  return (
    <section
      aria-labelledby="live-title"
      data-band={band}
      className={className}
    >
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading
            id="live-title"
            eyebrow="Live"
            title="Upcoming live classes"
            description="Revision classes on Zoom or Meet. Recordings are added to the course afterwards."
          />
        </Reveal>
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {classes.map((c, i) => {
            const at = new Date(c.live_at);
            return (
              <li key={c.lesson_id}>
                <Reveal delay={i * 60} className="h-full">
                  <Link
                    href={`/courses/${c.course_slug}`}
                    className="flex h-full card-lift flex-col gap-4 rounded-card border bg-surface p-6 shadow-card focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
                  >
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                      <CalendarClock aria-hidden className="size-4" />
                      <time dateTime={c.live_at}>
                        {DAY.format(at)} · {TIME.format(at)}
                      </time>
                    </span>
                    <span className="font-heading text-lg leading-snug font-semibold text-foreground">
                      {c.lesson_title}
                    </span>
                    <span className="text-base text-muted-foreground">
                      {c.course_code ? `${c.course_code} · ` : ""}
                      {c.course_title}
                    </span>
                    <span className="mt-auto inline-flex items-center gap-2 pt-2 text-sm text-muted-foreground">
                      <Lock aria-hidden className="size-3.5" />
                      Enrolled students get the link
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
