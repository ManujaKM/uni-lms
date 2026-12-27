import { ArrowRight, Check, Landmark } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { whatsappLink } from "@/config/brand";
import { formatLkr } from "@/lib/courses/format";
import { getPublishedCourses } from "@/lib/courses/queries";
import { courseKind } from "@/lib/courses/subject";
import { isOtherSubject } from "@/lib/dashboard/courses";
import { getSiteSettings } from "@/lib/settings/queries";
import { cn } from "@/lib/utils";
import type { Course } from "@/types";

const INCLUDED = [
  "Video lessons",
  "PDF notes",
  "Practice questions",
  "Live revision classes",
  "6 months access",
];

type Bundle = {
  university: string;
  year: number;
  semester: number;
  modules: number;
  full: number;
  price: number;
};

/**
 * Semester bundles from published core (non-ENH) courses: every university/term
 * with at least two paid modules. Returns the cheapest one, for "from LKR".
 */
function cheapestBundle(courses: Course[], discount: number): Bundle | null {
  const groups = new Map<string, Course[]>();
  for (const c of courses) {
    if (
      isOtherSubject(c.code) ||
      c.price_lkr <= 0 ||
      courseKind(c) === "Crash course"
    )
      continue;
    const key = `${c.university}|${c.year}|${c.semester}`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  let best: Bundle | null = null;
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const full = list.reduce((sum, c) => sum + c.price_lkr, 0);
    const price = Math.round((full * (100 - discount)) / 100);
    if (!best || price < best.price) {
      const { university, year, semester } = list[0];
      best = { university, year, semester, modules: list.length, full, price };
    }
  }
  return best;
}

function minPrice(courses: Course[]) {
  const prices = courses.map((c) => c.price_lkr).filter((p) => p > 0);
  return prices.length ? Math.min(...prices) : null;
}

/** Three plans with prices from the published catalogue and the bundle % from settings. */
export async function Pricing({
  className,
  band,
}: {
  className?: string;
  /** Home page band chain (alternating background, globals.css). */
  band?: "a" | "b";
}) {
  const [courses, settings] = await Promise.all([
    getPublishedCourses(),
    getSiteSettings(),
  ]);
  if (courses.length === 0) return null;
  const discount = settings.bundleDiscountPercent;
  const single = minPrice(
    courses.filter((c) => courseKind(c) !== "Crash course"),
  );
  const crash = minPrice(
    courses.filter((c) => courseKind(c) === "Crash course"),
  );
  const bundle = cheapestBundle(courses, discount);
  const bundleHref = bundle
    ? `/courses?${new URLSearchParams({
        university: bundle.university,
        year: String(bundle.year),
        semester: String(bundle.semester),
      })}`
    : "/courses";

  const plans = [
    {
      name: "Single module",
      blurb: "One module, start to finish. Pick exactly what you need.",
      price: single !== null ? `from ${formatLkr(single)}` : "See courses",
      cta: { label: "Browse modules", href: "/courses" },
      highlight: false,
    },
    {
      name: "Semester bundle",
      blurb: bundle
        ? `All ${bundle.modules} core modules of ${bundle.university} Year ${bundle.year} · Semester ${bundle.semester}${discount > 0 ? `, ${discount}% off` : ""}.`
        : `All core modules of one semester${discount > 0 ? `, ${discount}% off` : ""}.`,
      price: bundle
        ? `from ${formatLkr(bundle.price)}`
        : discount > 0
          ? `Save ${discount}%`
          : "Ask us",
      was: bundle && discount > 0 ? formatLkr(bundle.full) : null,
      cta: { label: "See the semester", href: bundleHref },
      note: "One deposit for every module: WhatsApp us and we enroll you in all of them.",
      highlight: true,
    },
    {
      name: "Crash course",
      blurb:
        "Short and exam-focused: the key topics and past-paper style questions.",
      price: crash !== null ? `from ${formatLkr(crash)}` : "Before exams",
      cta: { label: "Find crash courses", href: "/courses?q=crash" },
      highlight: false,
    },
  ];

  return (
    <section
      aria-labelledby="pricing-title"
      data-band={band}
      className={className}
    >
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading
            id="pricing-title"
            eyebrow="Pricing"
            title="Simple prices, per module"
            description="Every plan includes the same lessons and notes. Pay once per module, by bank deposit."
          />
        </Reveal>
        <ul className="mt-12 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan, i) => (
            <li key={plan.name} className="flex">
              <Reveal
                delay={i * 70}
                className={cn(
                  "relative flex w-full flex-col rounded-card border bg-surface p-6 shadow-card",
                  plan.highlight &&
                    "border-2 border-primary shadow-lift lg:-my-4 lg:py-8",
                )}
              >
                {plan.highlight && (
                  <Badge variant="gold" className="absolute -top-3 left-6">
                    Best value
                  </Badge>
                )}
                <h3 className="font-heading text-h3 font-semibold text-foreground">
                  {plan.name}
                </h3>
                <p className="mt-2 text-base text-muted-foreground">
                  {plan.blurb}
                </p>
                <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-title text-foreground">
                    {plan.price}
                  </span>
                  {"was" in plan && plan.was && (
                    <span className="text-sm text-muted-foreground line-through">
                      {plan.was}
                    </span>
                  )}
                </p>
                <p className="mt-6 text-sm font-semibold text-foreground">
                  What&apos;s included
                </p>
                <ul className="mt-4 flex flex-col gap-2">
                  {INCLUDED.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-base text-foreground"
                    >
                      <Check
                        aria-hidden
                        className="size-4 shrink-0 text-success"
                        strokeWidth={3}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-col gap-4 pt-8">
                  <Link
                    href={plan.cta.href}
                    className={buttonVariants({
                      variant: plan.highlight ? "primary" : "secondary",
                      size: "lg",
                    })}
                  >
                    {plan.cta.label}
                    <ArrowRight aria-hidden />
                  </Link>
                  {"note" in plan && plan.note && (
                    <p className="text-sm text-muted-foreground">
                      {plan.note}{" "}
                      <a
                        href={whatsappLink("Hi! I'd like the semester bundle.")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary underline underline-offset-2"
                      >
                        Ask on WhatsApp
                      </a>
                    </p>
                  )}
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          <Landmark aria-hidden className="size-4 shrink-0" />
          Pay by bank deposit · access opens after slip approval
        </p>
      </div>
    </section>
  );
}
