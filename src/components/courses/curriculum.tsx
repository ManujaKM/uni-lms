import {
  CalendarIcon,
  FileTextIcon,
  LockIcon,
  PlayCircleIcon,
} from "lucide-react";
import Link from "next/link";

import { LESSON_TYPE_LABEL, formatLiveAt } from "@/lib/courses/format";
import type { CurriculumSection } from "@/lib/courses/queries";
import type { LessonType } from "@/types";

const ICONS: Record<LessonType, typeof PlayCircleIcon> = {
  video: PlayCircleIcon,
  pdf: FileTextIcon,
  live: CalendarIcon,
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
      <p className="text-sm text-muted-foreground">
        The curriculum is being prepared.
      </p>
    );
  }

  return (
    <ol className="grid gap-3">
      {sections.map((section, i) => (
        <li key={section.id} className="overflow-hidden rounded-xl border">
          {/* <details> needs no JavaScript; first section open by default. */}
          <details open={i === 0} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 bg-muted/50 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
              <span>{section.title}</span>
              <span className="shrink-0 text-xs font-normal text-muted-foreground">
                {section.lessons.length}{" "}
                {section.lessons.length === 1 ? "lesson" : "lessons"}
              </span>
            </summary>
            <ul className="divide-y">
              {section.lessons.map((lesson) => {
                const Icon = ICONS[lesson.type];
                const meta =
                  lesson.type === "live" && lesson.liveAt
                    ? formatLiveAt(lesson.liveAt)
                    : LESSON_TYPE_LABEL[lesson.type];
                return (
                  <li
                    key={lesson.id}
                    className="flex min-h-12 items-center gap-3 px-4 py-2.5"
                  >
                    <Icon
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{lesson.title}</p>
                      <p className="text-xs text-muted-foreground">{meta}</p>
                    </div>
                    {lesson.isFreePreview && lesson.type !== "live" ? (
                      <Link
                        href={`/courses/${courseSlug}/preview/${lesson.id}`}
                        className="shrink-0 rounded-md px-2 py-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                      >
                        Free preview
                      </Link>
                    ) : (
                      <LockIcon
                        className="size-4 shrink-0 text-muted-foreground/60"
                        aria-label="Available after enrolling"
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
