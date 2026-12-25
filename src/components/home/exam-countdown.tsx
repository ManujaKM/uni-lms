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
export async function ExamCountdown() {
  if (!EXAM_DATE) return null;
  const days = await daysUntilExams(EXAM_DATE);
  if (days === null || days < 0) return null;

  return (
    <section
      aria-label="Exam countdown"
      className="mx-auto max-w-page px-4 pt-16 sm:px-6 lg:pt-24"
    >
      <Reveal>
        <div className="flex flex-col items-start gap-4 rounded-band border border-gold/40 bg-gold-soft p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
              <CalendarClock aria-hidden className="size-6" />
            </span>
            <p className="font-heading text-2xl font-bold text-ink">
              {days === 0
                ? "Exams start today. Good luck!"
                : `Next exams in ${days} ${days === 1 ? "day" : "days"}`}
            </p>
          </div>
          <p className="text-[15px] text-gold-foreground">
            Start revising now with recorded lessons and live revision classes.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
