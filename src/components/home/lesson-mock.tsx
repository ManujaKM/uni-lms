import {
  Check,
  ChevronLeft,
  FileText,
  Maximize,
  Play,
  Radio,
  Volume2,
} from "lucide-react";

import { siteConfig } from "@/lib/site";

/**
 * Screenshot-style mock of the lesson player, built in HTML/CSS (no image to
 * download). Purely decorative: hidden from screen readers.
 */
export function LessonMock() {
  const lessons = [
    { title: "Big-O notation", icon: "done" as const },
    { title: "Sorting: merge sort", icon: "play" as const },
    { title: "Sorting notes (PDF)", icon: "pdf" as const },
    { title: "Live revision · Sat", icon: "live" as const },
  ];
  return (
    <div
      aria-hidden
      className="overflow-hidden rounded-band border bg-surface shadow-lift select-none"
    >
      {/* window bar */}
      <div className="flex items-center gap-2 border-b bg-background px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#F87171]" />
        <span className="size-2.5 rounded-full bg-gold" />
        <span className="size-2.5 rounded-full bg-[#4ADE80]" />
        <span className="ml-3 flex-1 truncate rounded-md bg-surface px-3 py-1 text-[11px] text-muted-foreground">
          {new URL(siteConfig.url).host}/learn/scs1308-foundations-of-algorithms
        </span>
      </div>
      <div className="grid sm:grid-cols-[minmax(0,1fr)_11.5rem]">
        <div className="p-3 sm:p-4">
          <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <ChevronLeft className="size-3.5" />
            SCS1308 · Foundations of Algorithms
          </p>
          {/* video */}
          <div className="relative mt-2 flex aspect-video items-center justify-center overflow-hidden rounded-card bg-ink">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgb(30_58_138/0.75),transparent_60%)]" />
            {/* whiteboard-style content */}
            <div className="absolute top-[14%] left-[8%] flex flex-col gap-1.5 font-mono text-[10px] text-white/70 sm:text-xs">
              <span>mergeSort(A, l, r):</span>
              <span className="pl-3">m = (l + r) / 2</span>
              <span className="pl-3">merge(A, l, m, r)</span>
              <span className="mt-1 text-gold">T(n) = 2T(n/2) + O(n)</span>
            </div>
            <span className="relative flex size-12 items-center justify-center rounded-full bg-white/95 shadow-lift">
              <Play className="ml-0.5 size-5 fill-navy text-navy" />
            </span>
            {/* watermark, as in the real player */}
            <span className="absolute top-3 right-3 text-[9px] text-white/30">
              Student name · 07X XXX XXXX
            </span>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-2 text-white/85">
              <Play className="size-3 fill-current" />
              <Volume2 className="size-3" />
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                <span className="block h-full w-3/5 rounded-full bg-gold" />
              </span>
              <span className="font-mono text-[10px]">14:05</span>
              <Maximize className="size-3" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="font-heading text-[15px] font-semibold text-foreground">
              Sorting: merge sort
            </p>
            <span className="rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground">
              Mark complete
            </span>
          </div>
        </div>
        {/* lesson list */}
        <div className="hidden border-l bg-background/60 p-3 sm:block">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Week 3
          </p>
          <ul className="mt-2 flex flex-col gap-1">
            {lessons.map((l) => (
              <li
                key={l.title}
                className={
                  l.icon === "play"
                    ? "flex items-center gap-2 rounded-lg bg-primary-soft px-2 py-2"
                    : "flex items-center gap-2 rounded-lg px-2 py-2"
                }
              >
                <span
                  className={
                    l.icon === "done"
                      ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success"
                      : l.icon === "play"
                        ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                        : "flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-foreground"
                  }
                >
                  {l.icon === "done" && (
                    <Check className="size-3" strokeWidth={3} />
                  )}
                  {l.icon === "play" && (
                    <Play className="ml-px size-2.5 fill-current" />
                  )}
                  {l.icon === "pdf" && <FileText className="size-3" />}
                  {l.icon === "live" && <Radio className="size-3" />}
                </span>
                <span className="truncate text-[11px] font-medium text-foreground">
                  {l.title}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-lg border bg-surface p-2">
            <p className="text-[10px] font-medium text-muted-foreground">
              Course progress
            </p>
            <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
              <span className="block h-full w-[42%] rounded-full bg-primary" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
