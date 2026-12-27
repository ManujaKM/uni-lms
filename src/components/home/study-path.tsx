import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getPublishedCourses } from "@/lib/courses/queries";

const STEPS = [
  { year: 1, semester: 1 },
  { year: 1, semester: 2 },
  { year: 2, semester: 1 },
  { year: 2, semester: 2 },
] as const;

/**
 * "Your study path": Y1 S1 → Y2 S2 with the number of published courses in
 * each term (cached catalogue). Empty terms say "Coming soon".
 */
export async function StudyPath({ band }: { band?: "a" | "b" }) {
  const courses = await getPublishedCourses({});
  const count = (year: number, semester: number) =>
    courses.filter((c) => c.year === year && c.semester === semester).length;

  return (
    <section aria-labelledby="path-title" data-band={band}>
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading
            id="path-title"
            eyebrow="Your study path"
            title="From your first semester to your second year"
            description="Pick your term to see the modules we teach for it."
          />
        </Reveal>
        <div className="relative mt-12">
          {/* The line joining the steps (desktop). */}
          <span
            aria-hidden
            className="absolute top-[47px] right-[12.5%] left-[12.5%] hidden h-0.5 bg-linear-to-r from-primary via-primary/50 to-primary/20 lg:block"
          />
          <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {STEPS.map(({ year, semester }, i) => {
              const n = count(year, semester);
              const label = `Year ${year} · Semester ${semester}`;
              return (
                <li key={label} className="relative">
                  <Reveal delay={i * 60} className="h-full">
                    <Link
                      href={`/courses?year=${year}&semester=${semester}`}
                      className="group flex h-full card-lift flex-col items-start gap-4 rounded-card border bg-surface p-6 shadow-card focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none lg:items-center lg:text-center"
                    >
                      <span
                        className={
                          n > 0
                            ? "relative flex size-14 items-center justify-center rounded-full bg-primary font-heading text-lg font-bold text-primary-foreground ring-4 ring-background"
                            : "relative flex size-14 items-center justify-center rounded-full border-2 border-dashed border-primary/40 bg-surface font-heading text-lg font-bold text-primary ring-4 ring-background"
                        }
                      >
                        Y{year}S{semester}
                      </span>
                      <span className="font-heading text-lg font-semibold text-foreground">
                        {label}
                      </span>
                      {n > 0 ? (
                        <span className="inline-flex items-center gap-1 text-base font-medium text-primary">
                          {n} {n === 1 ? "course" : "courses"} available
                          <ArrowRight
                            aria-hidden
                            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          />
                        </span>
                      ) : (
                        <span className="rounded-full bg-gold-soft px-2 py-1 text-sm font-semibold text-gold-foreground">
                          Coming soon
                        </span>
                      )}
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
