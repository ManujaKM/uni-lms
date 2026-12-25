import { Check, Languages, Lock, Play, PlayCircle, Radio } from "lucide-react";

/** Floating chips around the preview card (desktop). Edit the text freely. */
const CHIPS = {
  preview: "Free preview",
  live: "Live class · Sat 8 pm",
  language: "Sinhala + English",
};

const chipBase =
  "absolute z-10 hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap shadow-lift lg:flex motion-safe:animate-bob";

/**
 * Illustration of the lesson player, built in HTML/CSS (no image to download).
 * Purely decorative: hidden from screen readers.
 */
export function HeroPreview() {
  const lessons = [
    {
      title: "Arrays and linked lists",
      state: "done" as const,
      meta: "Video lesson · done",
    },
    {
      title: "Stacks and queues",
      state: "current" as const,
      meta: "Video lesson · watching",
    },
    {
      title: "Trees and traversal",
      state: "locked" as const,
      meta: "PDF notes · locked",
    },
  ];
  return (
    <div
      aria-hidden
      className="relative mx-auto w-full max-w-[460px] select-none"
    >
      <span
        className={`${chipBase} -top-4 -left-6 bg-gold text-ink`}
        data-testid="hero-chip"
      >
        <PlayCircle className="size-4" />
        {CHIPS.preview}
      </span>
      <span
        className={`${chipBase} top-[46%] -right-8 border bg-surface text-ink [animation-delay:-1.6s]`}
        data-testid="hero-chip"
      >
        <Radio className="size-4 text-primary" />
        {CHIPS.live}
      </span>
      <span
        className={`${chipBase} -bottom-5 left-6 bg-primary text-white [animation-delay:-3.2s]`}
        data-testid="hero-chip"
      >
        <Languages className="size-4 text-gold" />
        {CHIPS.language}
      </span>
      <div className="rounded-band border border-white/20 bg-surface p-3 shadow-[0_32px_80px_-24px_rgb(0_0_0/0.6),0_8px_24px_-8px_rgb(0_0_0/0.3)] lg:motion-safe:animate-float">
        {/* video */}
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-card bg-ink">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(30_58_138/0.7),transparent_60%),radial-gradient(circle_at_85%_90%,rgb(245_181_36/0.14),transparent_50%)]" />
          <div className="absolute inset-0 [background-image:linear-gradient(rgb(255_255_255/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.04)_1px,transparent_1px)] [background-size:24px_24px]" />
          <span className="relative flex size-14 items-center justify-center rounded-full bg-white/95 shadow-lift">
            <Play className="ml-0.5 size-6 fill-primary text-primary" />
          </span>
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-2">
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full w-2/5 rounded-full bg-white" />
            </span>
            <span className="font-mono text-[11px] text-white/80">08:42</span>
          </div>
        </div>
        {/* course + progress */}
        <div className="px-2 pt-4 pb-2">
          <p className="text-xs font-semibold text-primary">
            UCSC · Year 1 · Semester 2
          </p>
          <p className="mt-1 font-heading text-lg font-semibold text-ink">
            Data Structures and Algorithms
          </p>
          <div className="mt-3 flex items-center gap-3">
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <span className="block h-full w-[38%] rounded-full bg-primary" />
            </span>
            <span className="text-xs font-semibold text-muted-foreground">
              38%
            </span>
          </div>
        </div>
        {/* lessons */}
        <ul className="mt-2 flex flex-col gap-1.5 px-1 pb-1">
          {lessons.map((l) => (
            <li
              key={l.title}
              className={
                l.state === "current"
                  ? "flex items-center gap-3 rounded-lg bg-primary-soft px-3 py-2.5"
                  : "flex items-center gap-3 rounded-lg px-3 py-2.5"
              }
            >
              {l.state === "done" && (
                <span className="flex size-7 items-center justify-center rounded-full bg-success-soft text-success">
                  <Check className="size-4" strokeWidth={3} />
                </span>
              )}
              {l.state === "current" && (
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-white">
                  <Play className="ml-0.5 size-3.5 fill-white" />
                </span>
              )}
              {l.state === "locked" && (
                <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Lock className="size-3.5" />
                </span>
              )}
              <span className="flex min-w-0 flex-col">
                <span
                  className={
                    l.state === "locked"
                      ? "truncate text-sm font-medium text-muted-foreground"
                      : "truncate text-sm font-semibold text-ink"
                  }
                >
                  {l.title}
                </span>
                <span className="text-xs text-muted-foreground">{l.meta}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
