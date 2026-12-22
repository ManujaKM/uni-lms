import {
  CalendarClock,
  ChevronDown,
  FileText,
  Lock,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";

import { LESSON_TYPE_LABEL, formatLiveAt } from "@/lib/courses/format";
import type { CurriculumSection } from "@/lib/courses/queries";
import type { LessonType } from "@/types";

const ICONS: Record<LessonType, typeof PlayCircle> = {
  video: PlayCircle,
  pdf: FileText,
  live: CalendarClock,
};

export function Curriculum({
  courseSlug,
  sections,
}: {
  courseSlug: string;
  sections: CurriculumSection[];
}) {
  if (sections.length === 0) {
    return (
      <p className="text-[15px] text-muted-foreground">
        The curriculum is being prepared.
      </p>
    );
  }

  return (
    <ol className="flex flex-col gap-3">
      {sections.map((section, i) => (
        <li
          key={section.id}
          className="overflow-hidden rounded-card border bg-surface shadow-card"
        >
          {/* <details> needs no JavaScript; first section open by default. */}
          <details open={i === 0} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-4 outline-none focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-heading text-sm font-bold text-primary">
                {i + 1}
              </span>
              <span className="flex-1 font-heading text-[17px] font-semibold text-ink">
                {section.title}
              </span>
              <span className="shrink-0 text-[13px] font-medium text-muted-foreground">
                {section.lessons.length}{" "}
                {section.lessons.length === 1 ? "lesson" : "lessons"}
              </span>
              <ChevronDown
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <ul className="divide-y border-t">
              {section.lessons.map((lesson) => {
                const Icon = ICONS[lesson.type];
                const meta =
                  lesson.type === "live" && lesson.liveAt
                    ? `Live class · ${formatLiveAt(lesson.liveAt)}`
                    : LESSON_TYPE_LABEL[lesson.type];
                const preview = lesson.isFreePreview && lesson.type !== "live";
                return (
                  <li
                    key={lesson.id}
                    className="flex min-h-14 items-center gap-3 px-5 py-3"
                  >
                    <Icon
                      className={
                        preview
                          ? "size-5 shrink-0 text-primary"
                          : "size-5 shrink-0 text-muted-foreground"
                      }
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-ink">
                        {lesson.title}
                      </p>
                      <p className="text-[13px] text-muted-foreground">
                        {meta}
                      </p>
                    </div>
                    {preview ? (
                      <Link
                        href={`/courses/${courseSlug}/preview/${lesson.id}`}
                        className="inline-flex h-9 shrink-0 items-center rounded-full bg-gold-soft px-3 text-[13px] font-semibold text-gold-foreground transition-colors hover:bg-gold/35"
                      >
                        Free preview
                      </Link>
                    ) : (
                      <Lock
                        className="size-4 shrink-0 text-muted-foreground/70"
                        role="img"
                        aria-label="Unlocks after you enroll"
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        </li>
      ))}
    </ol>
  );
}
