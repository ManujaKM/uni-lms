import Image from "next/image";

import { cn } from "@/lib/utils";
import type { Course } from "@/types";

// Calm, distinct colours per university for the placeholder artwork.
const TONES: Record<string, string> = {
  UCSC: "from-sky-600 to-indigo-700",
  "University of Moratuwa": "from-amber-600 to-red-700",
  "University of Kelaniya": "from-emerald-600 to-teal-700",
  SLIIT: "from-blue-700 to-slate-800",
  NSBM: "from-green-600 to-emerald-800",
  IIT: "from-violet-600 to-fuchsia-700",
};

export function CourseThumbnail({
  course,
  className,
  priority = false,
}: {
  course: Pick<
    Course,
    "title" | "university" | "year" | "semester" | "thumbnail_url"
  >;
  className?: string;
  priority?: boolean;
}) {
  if (course.thumbnail_url) {
    return (
      <div
        className={cn(
          "relative aspect-video overflow-hidden bg-muted",
          className,
        )}
      >
        <Image
          src={course.thumbnail_url}
          alt=""
          fill
          sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
          priority={priority}
        />
      </div>
    );
  }

  // No image yet: lightweight CSS placeholder (no network request).
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex aspect-video flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white",
        TONES[course.university] ?? "from-slate-600 to-slate-800",
        className,
      )}
    >
      <span className="text-xs font-medium tracking-wide uppercase opacity-80">
        {course.university} · Y{course.year} S{course.semester}
      </span>
      <span className="line-clamp-2 font-heading text-lg leading-snug font-semibold">
        {course.title}
      </span>
    </div>
  );
}
