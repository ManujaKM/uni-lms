import { useId } from "react";

import { courseArt } from "@/lib/courses/subject";
import { cn } from "@/lib/utils";
import type { Course } from "@/types";

/**
 * Course artwork: a faint subject pattern on the course tint, with the big
 * symbol and module code on top. Pattern by symbol (set in the admin course
 * form), else by keywords in the title, else dots. Decorative (aria-hidden):
 * the title and code are always printed next to it.
 */
export type CoverPattern =
  | "circuit"
  | "graph"
  | "matrix"
  | "bell"
  | "rising"
  | "cylinders"
  | "boxes"
  | "brackets"
  | "windows"
  | "flow"
  | "dots";

const BY_SYMBOL: Record<string, CoverPattern> = {
  C: "circuit",
  CPU: "circuit",
  "∧∨": "graph",
  "[A]": "matrix",
  σ: "bell",
  "O(n)": "rising",
  DB: "cylinders",
  OOP: "boxes",
  "</>": "brackets",
  "{ }": "brackets",
  OS: "windows",
  SE: "flow",
};

const BY_TITLE: [RegExp, CoverPattern][] = [
  [/database|sql/i, "cylinders"],
  [/object[- ]oriented|\boop\b/i, "boxes"],
  [/operating system/i, "windows"],
  [/software engineering|requirement|design pattern/i, "flow"],
  [/statistic|probability/i, "bell"],
  [/algorithm|complexity|data structure/i, "rising"],
  [/discrete|graph|logic/i, "graph"],
  [/linear algebra|matri/i, "matrix"],
  [/web|program|coding|\bc\b/i, "brackets"],
  [/computer system|architecture|circuit|electronic/i, "circuit"],
];

export function coverPattern(
  course: Pick<Course, "title"> & Partial<Pick<Course, "symbol">>,
): CoverPattern {
  const symbol = course.symbol?.trim();
  if (symbol && BY_SYMBOL[symbol]) return BY_SYMBOL[symbol];
  return BY_TITLE.find(([re]) => re.test(course.title))?.[1] ?? "dots";
}

type CoverCourse = Pick<Course, "title"> &
  Partial<Pick<Course, "symbol" | "tint" | "short_code" | "code">>;

const SIZES = {
  card: { symbol: "text-5xl", code: "text-sm" },
  compact: { symbol: "text-3xl", code: "text-sm" },
  hero: { symbol: "text-7xl sm:text-8xl", code: "text-base" },
} as const;

export function CourseCover({
  course,
  size = "card",
  showCode = true,
  className,
}: {
  course: CoverCourse;
  size?: keyof typeof SIZES;
  showCode?: boolean;
  className?: string;
}) {
  const art = courseArt(course);
  const pattern = coverPattern(course);
  const s = SIZES[size];
  return (
    <div
      aria-hidden
      className={cn(
        "relative isolate flex flex-col items-center justify-center gap-1 overflow-hidden bg-(--tint) dark:bg-[color-mix(in_oklab,var(--tint)_16%,var(--surface))]",
        className,
      )}
      style={{ "--tint": art.tint } as React.CSSProperties}
    >
      <PatternSvg
        pattern={pattern}
        className="absolute inset-0 -z-10 size-full text-navy/15 dark:text-white/10"
      />
      <span
        className={cn(
          "font-heading leading-none font-bold tracking-tight text-navy dark:text-white",
          s.symbol,
        )}
      >
        {art.symbol}
      </span>
      {showCode && course.code && course.code !== art.symbol && (
        <span
          className={cn(
            "font-mono font-semibold tracking-wider text-navy/80 dark:text-on-dark",
            s.code,
          )}
        >
          {course.code}
        </span>
      )}
    </div>
  );
}

/** Full-bleed tint + pattern behind a section (course page hero). */
export function CoverBackdrop({ course }: { course: CoverCourse }) {
  const art = courseArt(course);
  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10 bg-(--tint) dark:bg-[color-mix(in_oklab,var(--tint)_12%,var(--background))]"
      style={{ "--tint": art.tint } as React.CSSProperties}
    >
      <PatternSvg
        pattern={coverPattern(course)}
        className="absolute inset-0 size-full text-navy/10 dark:text-white/[0.07]"
      />
    </div>
  );
}

/** Line art in currentColor. Tiled patterns repeat; curves span the cover. */
function PatternSvg({
  pattern,
  className,
}: {
  pattern: CoverPattern;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const stroke = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };

  if (pattern === "bell" || pattern === "rising") {
    return (
      <svg
        viewBox="0 0 320 160"
        preserveAspectRatio="none"
        className={className}
      >
        {pattern === "bell" ? (
          <g {...stroke}>
            <path d="M0 140 H320" />
            <path d="M0 138 C 95 136, 115 28, 160 28 S 225 136, 320 138" />
            <path d="M40 138 C 110 134, 125 70, 160 70 S 210 134, 280 138" />
            <path d="M160 28 V140" strokeDasharray="4 6" />
            <path d="M118 96 V140 M202 96 V140" strokeDasharray="4 6" />
          </g>
        ) : (
          <g {...stroke}>
            <path d="M24 12 V140 H312" />
            <path d="M24 140 Q 220 136 300 16" />
            <path d="M24 140 L 300 64" />
            <path d="M24 140 Q 120 104 300 104" />
            <path d="M24 140 Q 200 140 300 132" />
          </g>
        )}
      </svg>
    );
  }

  const tiles: Record<
    Exclude<CoverPattern, "bell" | "rising">,
    { w: number; h: number; body: React.ReactNode }
  > = {
    circuit: {
      w: 96,
      h: 96,
      body: (
        <>
          <g {...stroke}>
            <path d="M0 24 H32 V56 H96" />
            <path d="M48 0 V12 H72 V40" />
            <path d="M8 96 V76 H56 V96" />
            <path d="M80 56 V84 H96" />
          </g>
          <g fill="currentColor">
            <circle cx="32" cy="56" r="3" />
            <circle cx="72" cy="40" r="3" />
            <circle cx="56" cy="76" r="3" />
            <circle cx="80" cy="84" r="3" />
          </g>
        </>
      ),
    },
    graph: {
      w: 128,
      h: 96,
      body: (
        <>
          <g {...stroke}>
            <path d="M16 20 L64 12 L104 36 L44 60 L16 20" />
            <path d="M64 12 L44 60 L88 80 L104 36" />
            <path d="M88 80 L128 68 M0 68 L16 20" />
          </g>
          <g fill="currentColor">
            <circle cx="16" cy="20" r="4" />
            <circle cx="64" cy="12" r="4" />
            <circle cx="104" cy="36" r="4" />
            <circle cx="44" cy="60" r="4" />
            <circle cx="88" cy="80" r="4" />
          </g>
        </>
      ),
    },
    matrix: {
      w: 32,
      h: 32,
      body: <path {...stroke} d="M32 0.5 H0.5 V32" />,
    },
    cylinders: {
      w: 96,
      h: 112,
      body: (
        <g {...stroke}>
          <ellipse cx="48" cy="24" rx="28" ry="8" />
          <path d="M20 24 V84 A28 8 0 0 0 76 84 V24" />
          <path d="M20 44 A28 8 0 0 0 76 44 M20 64 A28 8 0 0 0 76 64" />
        </g>
      ),
    },
    boxes: {
      w: 104,
      h: 104,
      body: (
        <g {...stroke}>
          <rect x="12" y="12" width="80" height="80" rx="6" />
          <rect x="26" y="26" width="52" height="52" rx="5" />
          <rect x="40" y="40" width="24" height="24" rx="4" />
        </g>
      ),
    },
    brackets: {
      w: 112,
      h: 72,
      body: (
        <g {...stroke}>
          <path d="M22 16 L8 36 L22 56" />
          <path d="M46 56 L62 16" />
          <path d="M86 16 L100 36 L86 56" />
        </g>
      ),
    },
    windows: {
      w: 136,
      h: 104,
      body: (
        <g {...stroke}>
          <rect x="10" y="10" width="72" height="52" rx="5" />
          <path d="M10 22 H82" />
          <rect x="48" y="40" width="72" height="52" rx="5" />
          <path d="M48 52 H120" />
        </g>
      ),
    },
    flow: {
      w: 168,
      h: 88,
      body: (
        <g {...stroke}>
          <rect x="10" y="24" width="44" height="28" rx="5" />
          <path d="M54 38 H86 M80 32 L86 38 L80 44" />
          <rect x="88" y="24" width="44" height="28" rx="5" />
          <path d="M110 52 V80 M104 74 L110 80 L116 74" />
        </g>
      ),
    },
    dots: {
      w: 16,
      h: 16,
      body: <circle cx="2" cy="2" r="1.5" fill="currentColor" />,
    },
  };
  const tile = tiles[pattern];
  return (
    <svg className={className}>
      <defs>
        <pattern
          id={id}
          width={tile.w}
          height={tile.h}
          patternUnits="userSpaceOnUse"
        >
          {tile.body}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
