import {
  ArrowRight,
  BookOpenCheck,
  Clapperboard,
  FileQuestion,
  GraduationCap,
  Languages,
  MessageCircle,
  PlayCircle,
  Search,
  Upload,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { CourseGrid } from "@/components/courses/course-card";
import { FaqList, type Faq } from "@/components/home/faq-list";
import { FindModule } from "@/components/home/find-module";
import { HeroPreview } from "@/components/home/hero-preview";
import { initialsOf } from "@/components/layout/nav-types";
import { Reveal } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { brand, whatsappLink } from "@/config/brand";
import { getCourseStats, getFeaturedCourses } from "@/lib/courses/queries";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: `${brand.name} — ${brand.tagline}` },
  description: brand.description,
  alternates: { canonical: "/" },
};

const FREE_SESSION_MESSAGE = "Hi! I'd like to join a free revision session.";

/** Short names for the chips; values match the /courses filter. */
const UNIVERSITY_CHIPS = [
  { label: "UCSC", value: "UCSC" },
  { label: "Moratuwa", value: "University of Moratuwa" },
  { label: "Kelaniya", value: "University of Kelaniya" },
  { label: "SLIIT", value: "SLIIT" },
  { label: "NSBM", value: "NSBM" },
  { label: "IIT", value: "IIT" },
];

const TRUST = [
  { icon: GraduationCap, text: "Taught by a UCSC CS graduate" },
  { icon: PlayCircle, text: "Free preview lessons" },
  { icon: Languages, text: "Sinhala + English explanations" },
  { icon: Clapperboard, text: "Recordings for revision" },
];

const STEPS = [
  {
    icon: Search,
    title: "Choose your module",
    text: "Find the course for your university, year and semester. Watch the free preview lessons first.",
  },
  {
    icon: Upload,
    title: "Deposit & upload slip",
    text: "Deposit the fee at the bank with your reference code, then upload a photo of the slip.",
  },
  {
    icon: BookOpenCheck,
    title: "Learn live and revise",
    text: "Join live classes, watch the video lessons and read the notes on your phone, any time.",
  },
];

const FEATURES = [
  {
    icon: Languages,
    title: "Sinhala + English",
    text: "Hard topics explained in the language that makes them click, with the English terms you need in the exam.",
  },
  {
    icon: FileQuestion,
    title: "Past-paper style practice",
    text: "Work through questions written the way your exams ask them, step by step.",
  },
  {
    icon: Clapperboard,
    title: "Recordings for revision",
    text: "Missed a class or need a second look? Rewatch the lessons as often as you like.",
  },
  {
    icon: Zap,
    title: "Exam crash courses",
    text: "Short, focused courses before the exams that cover what matters most.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How long do I get access to a course?",
    a: "6 months from the day your payment is approved. You can see the exact end date on your dashboard.",
  },
  {
    q: "Are the classes live or recorded?",
    a: "Both. Each course has recorded video lessons and PDF notes you can study any time, plus live revision classes. The date and time of every live class is shown in the course.",
  },
  {
    q: "How do I pay?",
    a: "By bank deposit. Deposit the course fee using your reference code, then upload a photo of the slip on the enroll page. We check it and unlock the course as soon as the deposit is confirmed.",
  },
  {
    q: "My university isn't listed. What can I do?",
    a: "Message us on WhatsApp with your university and module. We are adding more universities and can tell you what is coming next.",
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
              name: brand.name,
              url: siteConfig.url,
              description: brand.description,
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
      <Hero />
      <TrustStrip />
      <HowItWorks />
      <FeaturedCourses />
      <WhyModulo />
      <MeetTutor />
      <FaqSection />
      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* light decoration: soft primary glow + faint grid, fading out */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgb(14_21_48/0.035)_1px,transparent_1px),linear-gradient(90deg,rgb(14_21_48/0.035)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)] [background-size:44px_44px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full bg-primary/15 blur-[120px]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pt-16 lg:pb-24">
        <div className="flex flex-col items-start gap-6">
          <Badge className="px-3 py-1.5 text-[13px]">
            <GraduationCap aria-hidden />
            For 1st &amp; 2nd year university students
          </Badge>
          <h1 className="max-w-xl text-display">
            Pass your university modules with{" "}
            <span className="text-primary">confidence.</span>
          </h1>
          <p className="max-w-lg text-lead text-muted-foreground">
            Video lessons, clear notes and live revision classes, made for the
            way your modules are taught and examined.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/courses" className={buttonVariants({ size: "lg" })}>
              Browse courses
              <ArrowRight aria-hidden />
            </Link>
            <a
              href={whatsappLink(FREE_SESSION_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <MessageCircle aria-hidden className="text-[#1DA851]" />
              Join a free session
            </a>
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-medium text-muted-foreground">
              Modules for
            </p>
            <ul className="flex flex-wrap gap-2">
              {UNIVERSITY_CHIPS.map((u) => (
                <li key={u.value}>
                  <Link
                    href={`/courses?university=${encodeURIComponent(u.value)}`}
                    className="inline-flex h-9 items-center rounded-full border bg-surface px-3.5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-primary/40 hover:bg-primary-soft hover:text-primary-hover"
                  >
                    {u.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="w-full max-w-xl">
            <FindModule />
          </div>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}

function TrustStrip() {
  return (
    <section
      aria-label="Why students choose us"
      className="border-y bg-surface"
    >
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 sm:px-6 lg:grid-cols-4">
        {TRUST.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="text-[15px] leading-snug font-semibold text-ink">
              {text}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <Reveal>
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title="Three steps to your first lesson"
          description="No card needed: pay by bank deposit and start learning as soon as we confirm it."
        />
      </Reveal>
      <ol className="mt-10 grid gap-5 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title}>
            <Reveal delay={i * 80} className="h-full">
              <div className="relative flex h-full card-lift flex-col gap-4 rounded-card border bg-surface p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-full bg-primary font-heading text-lg font-bold text-white">
                    {i + 1}
                  </span>
                  <Icon aria-hidden className="size-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-[16px] text-muted-foreground">{text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FeaturedCourses() {
  return (
    <section aria-labelledby="featured-title" className="border-y bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            id="featured-title"
            eyebrow="Courses"
            title="Featured courses"
            description="Start with the free preview lessons, then enroll when you're ready."
          />
          <Link
            href="/courses"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "self-start px-3 text-primary sm:self-auto",
            )}
          >
            View all courses
            <ArrowRight aria-hidden />
          </Link>
        </Reveal>
        <div className="mt-10">
          <Suspense fallback={<CourseGridSkeleton />}>
            <FeaturedGrid />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function FeaturedGrid() {
  const courses = await getFeaturedCourses(3);
  if (courses.length === 0) {
    return (
      <p className="text-muted-foreground">New courses are coming soon.</p>
    );
  }
  const stats = await getCourseStats(courses.map((c) => c.id));
  return <CourseGrid courses={courses} stats={stats} />;
}

function CourseGridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="overflow-hidden rounded-card border bg-surface">
          <Skeleton className="aspect-[16/8] rounded-none" />
          <div className="flex flex-col gap-3 p-5">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-3 h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function WhyModulo() {
  return (
    <section aria-labelledby="why-title" className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading
            id="why-title"
            tone="dark"
            eyebrow={`Why ${brand.name}`}
            title="Built around your exams, not a textbook"
          />
        </Reveal>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 70} className="h-full">
                <div className="flex h-full flex-col gap-3 rounded-card border border-white/10 bg-white/[0.04] p-6">
                  <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-white">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-white">{title}</h3>
                  <p className="text-[15px] text-white/75">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MeetTutor() {
  const { tutor } = brand;
  return (
    <section
      aria-labelledby="tutor-title"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <Reveal>
        <div className="grid items-center gap-8 rounded-band border bg-surface p-6 shadow-card sm:p-10 md:grid-cols-[auto_1fr] md:gap-12">
          {/* TODO: add the tutor photo in src/config/brand.ts (tutor.photo). */}
          <div className="relative mx-auto size-40 shrink-0 overflow-hidden rounded-band bg-primary-soft sm:size-48 md:mx-0">
            {tutor.photo ? (
              <Image
                src={tutor.photo}
                alt={`${tutor.name}, ${brand.name} tutor`}
                fill
                sizes="192px"
                className="object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="flex size-full items-center justify-center font-heading text-6xl font-bold text-primary"
              >
                {initialsOf(tutor.name)}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">
              Meet your tutor
            </p>
            <div>
              <h2 id="tutor-title" className="text-title">
                {tutor.name}
              </h2>
              <p className="mt-1 font-medium text-muted-foreground">
                {tutor.degree}
              </p>
            </div>
            {/* TODO: replace with your own intro (2–3 lines) in src/config/brand.ts. */}
            {tutor.intro.map((line) => (
              <p key={line} className="text-lead text-ink/85">
                {line}
              </p>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="border-t bg-surface"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:py-24">
        <Reveal>
          <SectionHeading
            id="faq-title"
            eyebrow="FAQ"
            title="Questions, answered"
            description="Something else on your mind? Message us on WhatsApp."
          />
        </Reveal>
        <Reveal>
          <FaqList items={FAQS} />
        </Reveal>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="px-4 py-16 sm:px-6 lg:py-20"
    >
      <Reveal>
        <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-6 overflow-hidden rounded-band bg-primary px-6 py-10 text-white sm:px-12 sm:py-14 md:flex-row md:items-center md:justify-between">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-3xl"
          />
          <div className="relative flex max-w-xl flex-col gap-2">
            <h2 id="cta-title" className="text-title text-white">
              Try a free revision session
            </h2>
            <p className="text-lead text-white/85">
              See how we teach before you enroll. Message us on WhatsApp and
              we&apos;ll send you the next session.
            </p>
          </div>
          <a
            href={whatsappLink(FREE_SESSION_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "white", size: "lg" }),
              "relative",
            )}
          >
            <MessageCircle aria-hidden className="text-[#1DA851]" />
            Chat on WhatsApp
          </a>
        </div>
      </Reveal>
    </section>
  );
}
