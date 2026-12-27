import { CalendarClock } from "lucide-react";
import { cacheLife } from "next/cache";

import { Reveal } from "@/components/motion/reveal";
import { EXAM_DATE } from "@/config/brand";

const DAY_MS = 86_400_000;

/**
 * Days until EXAM_DATE (Sri Lanka midnight). Cache Components forbids reading
 * the clock during prerender, so the result is cached and refreshed hourly.
 */
async function daysUntilExams(date: string) {
  "use cache";
  cacheLife("hours");
  const exam = Date.parse(`${date}T00:00:00+05:30`);
  if (Number.isNaN(exam)) return null;
  return Math.ceil((exam - Date.now()) / DAY_MS);
}

/** "Next exams in X days". Hidden when EXAM_DATE is unset or has passed. */
export async function ExamCountdown({ band }: { band?: "a" | "b" }) {
  if (!EXAM_DATE) return null;
  const days = await daysUntilExams(EXAM_DATE);
  if (days === null || days < 0) return null;

  return (
    <section
      aria-label="Exam countdown"
      data-band={band}
      className="px-4 py-12 sm:px-6"
    >
      <Reveal>
        <div className="mx-auto flex max-w-page flex-col items-start gap-4 rounded-band border border-gold/40 bg-gold-soft p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-center gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface/70 text-gold-foreground">
              <CalendarClock aria-hidden className="size-5" />
            </span>
            <p className="font-heading text-h3 font-bold text-foreground">
              {days === 0
                ? "Exams start today. Good luck!"
                : `Next exams in ${days} ${days === 1 ? "day" : "days"}`}
            </p>
          </div>
          <p className="text-base text-gold-foreground">
            Start revising now with recorded lessons and live revision classes.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
