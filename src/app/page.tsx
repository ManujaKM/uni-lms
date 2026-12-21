import {
  BookOpenCheckIcon,
  CreditCardIcon,
  MessageCircleIcon,
  PlayCircleIcon,
  SearchIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CourseGrid } from "@/components/courses/course-card";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { getFeaturedCourses } from "@/lib/courses/queries";
import { siteConfig, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} | ${siteConfig.tagline}` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

const STEPS = [
  {
    icon: SearchIcon,
    title: "Choose your course",
    text: "Find the module for your university, year and semester. Watch a free preview first.",
  },
  {
    icon: CreditCardIcon,
    title: "Pay securely",
    text: "Pay by bank transfer (upload your slip) or online. We activate your course quickly.",
  },
  {
    icon: PlayCircleIcon,
    title: "Start learning",
    text: "Watch video lessons, download PDF notes and join live revision classes from your phone.",
  },
];

const FAQS = [
  {
    q: "Which universities do you cover?",
    a: "We start with UCSC and are adding courses for the University of Moratuwa, University of Kelaniya, SLIIT, NSBM and IIT. Use the filters on the Courses page to find your modules.",
  },
  {
    q: "How do I pay?",
    a: "You can pay by bank transfer and upload a photo of the slip, or pay online. Your course is unlocked as soon as the payment is confirmed.",
  },
  {
    q: "How long do I have access to a course?",
    a: "You keep access for the whole semester, including the exam period. The exact access period is shown on each course page.",
  },
  {
    q: "Can I watch on my phone?",
    a: "Yes. Everything works on mobile, and videos adjust to your connection so they use less data.",
  },
  {
    q: "Can I try before I pay?",
    a: "Yes. Most courses have free preview lessons. Open a course and look for the “Free preview” lessons in the curriculum.",
  },
  {
    q: "What if I have a question about a lesson?",
    a: "Message us on WhatsApp and we will help you, or ask during the live revision classes.",
  },
];

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "EducationalOrganization",
              name: siteConfig.name,
              url: siteConfig.url,
              description: siteConfig.description,
              areaServed: "LK",
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />

      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-muted/60 to-background">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:px-6 sm:py-24">
          <p className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            For 1st &amp; 2nd year university students in Sri Lanka
          </p>
          <h1 className="max-w-3xl font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
            Pass your university modules with confidence.
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            Clear video lessons, exam-focused PDF notes and live revision
            classes for UCSC, Moratuwa, Kelaniya, SLIIT, NSBM and IIT modules.
            Learn at your own pace, on your phone.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/courses"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 px-6 text-base",
              )}
            >
              Browse courses
            </Link>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 px-6 text-base",
              )}
            >
              <MessageCircleIcon />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Featured courses */}
      <section
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
        aria-labelledby="featured"
      >
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2
              id="featured"
              className="font-heading text-2xl font-semibold tracking-tight"
            >
              Featured courses
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Start with a free preview.
            </p>
          </div>
          <Link
            href="/courses"
            className="shrink-0 text-sm font-medium underline-offset-4 hover:underline"
          >
            View all →
          </Link>
        </div>
        <Suspense fallback={<GridSkeleton />}>
          <FeaturedCourses />
        </Suspense>
      </section>

      {/* How it works */}
      <section className="border-y bg-muted/40" aria-labelledby="how">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2
            id="how"
            className="font-heading text-2xl font-semibold tracking-tight"
          >
            How it works
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="rounded-xl border bg-background p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <step.icon
                    className="size-5 text-muted-foreground"
                    aria-hidden
                  />
                </div>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section
        className="mx-auto max-w-3xl px-4 py-14 sm:px-6"
        aria-labelledby="faq"
      >
        <h2
          id="faq"
          className="font-heading text-2xl font-semibold tracking-tight"
        >
          Frequently asked questions
        </h2>
        <div className="mt-6 divide-y rounded-xl border">
          {FAQS.map((f) => (
            <details key={f.q} className="group px-4">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden
                  className="text-xl text-muted-foreground transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-4 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="font-heading text-xl font-semibold">
              Still have questions?
            </h2>
            <p className="mt-1 text-sm opacity-80">
              Message us on WhatsApp. We usually reply within a few hours.
            </p>
          </div>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#25D366] px-5 font-medium text-black transition-opacity hover:opacity-90"
          >
            <MessageCircleIcon className="size-5" aria-hidden />
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}

async function FeaturedCourses() {
  const courses = await getFeaturedCourses(3);
  if (courses.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
        <BookOpenCheckIcon className="size-5" aria-hidden />
        New courses are coming soon.
      </div>
    );
  }
  return <CourseGrid courses={courses} />;
}

function GridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
