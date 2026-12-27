import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Clapperboard,
  FileQuestion,
  FileText,
  GraduationCap,
  Languages,
  MessageCircle,
  PlayCircle,
  Radio,
  Search,
  Upload,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import {
  CourseGrid,
  CourseGridSkeleton,
} from "@/components/courses/course-card";
import { CampusStrip } from "@/components/home/campus-strip";
import { CourseMarquee } from "@/components/home/course-marquee";
import { ExamCountdown } from "@/components/home/exam-countdown";
import { FaqList, type Faq } from "@/components/home/faq-list";
import { LeadMagnet } from "@/components/home/lead-magnet";
import { LiveClasses } from "@/components/home/live-classes";
import { MobileCtaBar } from "@/components/home/mobile-cta-bar";
import { PaymentSteps } from "@/components/home/payment-steps";
import { Pricing } from "@/components/home/pricing";
import { SampleLesson } from "@/components/home/sample-lesson";
import { HeroBackground } from "@/components/home/hero-background";
import { LessonMock } from "@/components/home/lesson-mock";
import {
  ModuleSearch,
  type SearchCourse,
} from "@/components/home/module-search";
import { PhotoBackground } from "@/components/home/photo-background";
import { StudyPath } from "@/components/home/study-path";
import { WaveDivider } from "@/components/home/wave-divider";
import { initialsOf } from "@/components/layout/nav-types";
import { Reveal } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { brand, whatsappLink } from "@/config/brand";
import { BACKGROUNDS } from "@/data/photoCredits";
import { UNIVERSITIES } from "@/lib/auth/constants";
import {
  getCourseStats,
  getFeaturedCourses,
  getPublishedCourses,
} from "@/lib/courses/queries";
import { courseArt } from "@/lib/courses/subject";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: `${brand.name} — ${brand.tagline}` },
  description: brand.description,
  alternates: { canonical: "/" },
};

const FREE_SESSION_MESSAGE = "Hi! I'd like to join a free revision session.";

/** Section shell: 1200px content, 64px vertical padding on phones, 96px on desktop. */
const SECTION = "mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24";

const TRUST = [
  { icon: GraduationCap, text: "Taught by a UCSC CS graduate" },
  { icon: PlayCircle, text: "Free preview lessons" },
  { icon: Languages, text: "Sinhala + English" },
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

const LESSON_POINTS = [
  {
    icon: PlayCircle,
    title: "Video lessons",
    text: "Short, focused videos for every topic. Pause, rewind and watch on mobile data.",
  },
  {
    icon: FileText,
    title: "PDF notes",
    text: "Clear notes for each lesson, ready to read on your phone before the exam.",
  },
  {
    icon: FileQuestion,
    title: "Past-paper style practice",
    text: "Questions written the way your exams ask them, worked through step by step.",
  },
  {
    icon: Radio,
    title: "Live revision recordings",
    text: "Missed a live class? The recording is added to the course for revision.",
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
    a: "Both. Each course has recorded video lessons and PDF notes you can study any time, plus live revision classes. The date and time of every live class is shown in the course, and the recordings are added afterwards.",
  },
  {
    q: "How do I pay?",
    a: "By bank deposit. Deposit the course fee using your reference code, then upload a photo of the slip on the enroll page. We check it and unlock the course as soon as the deposit is confirmed.",
  },
  {
    q: "My university isn't listed. What can I do?",
    a: "Message us on WhatsApp with your university and module. We are adding more universities and can tell you what is coming next.",
  },
  {
    q: "Can I get a refund?",
    a: "Please watch the free preview lessons before you pay, so you know the course is right for you. If something goes wrong, message us on WhatsApp with your reference code and we will review your request. Our refund policy has the details.",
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
      <SampleLesson className="bg-background" />
      <CampusStrip />
      <Suspense fallback={<div className="h-[54px] border-y bg-surface" />}>
        <CourseMarquee />
      </Suspense>
      <Suspense fallback={<div className="h-[420px]" />}>
        <StudyPath />
      </Suspense>
      <FeaturedCourses />
      <HowItWorks />
      <InsideLesson />
      <Suspense>
        <LiveClasses />
      </Suspense>
      <WhyModulo />
      <Suspense>
        <ExamCountdown />
      </Suspense>
      <MeetTutor />
      <Pricing className="border-t bg-background" />
      <PaymentSteps className="bg-background" />
      <FaqSection />
      <LeadMagnet className="border-t bg-background" />
      <FinalCta />
      <MobileCtaBar />
    </>
  );
}

function Hero() {
  return (
    // Pulled up under the transparent sticky header (h-16).
    <section
      data-header-overlay
      className="relative -mt-16 flex min-h-[85svh] flex-col bg-ink pt-16 lg:min-h-[92vh]"
    >
      <HeroBackground photo={BACKGROUNDS.hero} />
      <HeroFloatingCards />
      <div className="relative z-10 mx-auto flex w-full max-w-[880px] flex-1 flex-col items-center justify-center px-4 pt-10 pb-14 text-center sm:px-6 lg:pt-12 lg:pb-16">
        <span className="glass-badge inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-white">
          <GraduationCap aria-hidden className="size-4 text-gold" />
          For 1st &amp; 2nd year university students
        </span>
        <h1 className="mt-6 font-heading text-[38px] leading-[1.1] font-bold tracking-tight text-balance text-white sm:text-5xl lg:text-[64px] lg:leading-[1.05]">
          Pass your university modules with{" "}
          <span className="relative inline-block text-gold">
            confidence.
            <svg
              aria-hidden
              viewBox="0 0 300 24"
              preserveAspectRatio="none"
              className="absolute inset-x-0 -bottom-[0.2em] h-[0.32em] w-full overflow-visible"
            >
              <path
                d="M4 17 C 70 7, 150 5, 296 12"
                pathLength={1}
                fill="none"
                stroke="currentColor"
                strokeWidth={4}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="hero-underline"
              />
            </svg>
          </span>
        </h1>
        <p className="mt-6 max-w-[600px] text-lg leading-relaxed text-[#D5DCEE]">
          Video lessons, clear notes and live revision classes, made for the way
          your modules are taught and examined.
        </p>
        <div className="mt-8 w-full max-w-[760px]">
          <Suspense fallback={<HeroSearchFallback />}>
            <HeroSearch />
          </Suspense>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <Link
            href="/courses"
            className="group inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[15px] font-semibold text-gold underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-gold/50 focus-visible:outline-none"
          >
            Browse all courses
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          <a
            href={whatsappLink(FREE_SESSION_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline-white" })}
          >
            <MessageCircle aria-hidden />
            Join a free session
          </a>
        </div>
      </div>
      <WaveDivider className="relative text-surface" />
    </section>
  );
}

const SEARCH_UNIVERSITIES = UNIVERSITIES.filter((u) => u !== "Other");

/** Search pill + "Popular" chips; course data is cached ("use cache"). */
async function HeroSearch() {
  const [courses, featured] = await Promise.all([
    getPublishedCourses(),
    getFeaturedCourses(),
  ]);
  const searchable: SearchCourse[] = courses.map((c) => ({
    slug: c.slug,
    code: c.code,
    title: c.title,
    university: c.university,
    ...courseArt(c),
  }));
  const popular = featured.slice(0, 4);
  return (
    <>
      <ModuleSearch courses={searchable} universities={SEARCH_UNIVERSITIES} />
      {popular.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 text-sm font-medium text-[#D5DCEE]">
            Popular:
          </span>
          {popular.map((c) => (
            <Link
              key={c.id}
              href={`/courses/${c.slug}`}
              className="glass-badge inline-flex min-h-11 max-w-[16rem] items-center rounded-full px-4 text-[13px] font-medium text-white transition-colors hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              <span className="truncate">
                {c.code ? `${c.code} ` : ""}
                {c.title}
              </span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

function HeroSearchFallback() {
  return (
    <>
      <ModuleSearch courses={[]} universities={SEARCH_UNIVERSITIES} />
      <div className="mt-5 h-11" />
    </>
  );
}

/** Small glass notes around the centred text (xl and up only). */
function HeroFloatingCards() {
  const card =
    "hero-glass absolute flex items-center gap-2.5 rounded-card px-4 py-3 text-sm font-semibold text-white motion-safe:animate-hover-y";
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 mx-auto hidden max-w-[1440px] xl:block"
    >
      <div className={cn(card, "top-[17%] left-[4%]")}>
        <span className="flex size-6 items-center justify-center rounded-full bg-[#22C55E] text-white">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
        Free preview lessons
      </div>
      <div
        className={cn(card, "top-[46%] right-[3%]")}
        style={{ animationDelay: "-2s" }}
      >
        <span className="relative flex size-2.5">
          <span className="absolute inset-0 rounded-full bg-[#F87171] motion-safe:animate-ping" />
          <span className="relative size-2.5 rounded-full bg-[#EF4444]" />
        </span>
        Live class · Sat 8 pm
      </div>
      <div
        className={cn(card, "top-[60%] left-[4%]")}
        style={{ animationDelay: "-4s" }}
      >
        <Languages className="size-4 text-gold" />
        Sinhala + English
      </div>
    </div>
  );
}

function TrustStrip() {
  return (
    <section
      aria-label="Why students choose us"
      className="border-b bg-surface"
    >
      <ul className="mx-auto grid max-w-page grid-cols-2 gap-x-4 gap-y-5 px-4 pt-4 pb-8 sm:px-6 lg:grid-cols-4">
        {TRUST.map(({ icon: Icon, text }, i) => (
          <li key={text}>
            <Reveal delay={i * 50} className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink shadow-card">
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="text-[15px] leading-snug font-semibold text-ink">
                {text}
              </span>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FeaturedCourses() {
  return (
    <section aria-labelledby="featured-title" className="border-y bg-surface">
      <div className={SECTION}>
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

function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className={SECTION}>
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
                  <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon aria-hidden className="size-6" />
                  </span>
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

function InsideLesson() {
  return (
    <section aria-labelledby="inside-title" className="border-y bg-surface">
      <div
        className={cn(
          SECTION,
          "grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14",
        )}
      >
        <Reveal className="order-2 lg:order-1">
          <LessonMock />
        </Reveal>
        <div className="order-1 flex flex-col gap-8 lg:order-2">
          <Reveal>
            <SectionHeading
              id="inside-title"
              eyebrow="Inside a lesson"
              title="Everything for the module in one place"
            />
          </Reveal>
          <ul className="flex flex-col gap-5">
            {LESSON_POINTS.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 60} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="font-heading text-lg font-semibold text-ink">
                      {title}
                    </span>
                    <span className="text-[15px] text-muted-foreground">
                      {text}
                    </span>
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function WhyModulo() {
  return (
    <section
      aria-labelledby="why-title"
      className="relative overflow-hidden bg-ink text-white"
    >
      <PhotoBackground photo={BACKGROUNDS.why} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-ink/90"
      />
      <WaveDivider className="relative rotate-180 text-surface" />
      <div className="relative mx-auto max-w-page px-4 py-12 sm:px-6 lg:py-16">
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
                <div className="flex h-full card-lift flex-col gap-3 rounded-card glass p-6">
                  <span className="flex size-12 items-center justify-center rounded-full bg-gold/15 text-gold ring-1 ring-gold/30">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-white">{title}</h3>
                  <p className="text-[15px] text-on-dark">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      <WaveDivider flip className="relative text-background" />
    </section>
  );
}

function MeetTutor() {
  const { tutor } = brand;
  return (
    <section aria-labelledby="tutor-title" className={SECTION}>
      <Reveal>
        <div className="grid items-center gap-8 rounded-band border bg-surface p-6 shadow-card sm:p-10 md:grid-cols-[auto_1fr] md:gap-12">
          {/* TODO: your photo is brand.tutor.photo in src/config/brand.ts (square, in public/). */}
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
          <div className="flex flex-col items-start gap-4">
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
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "secondary" })}
            >
              <MessageCircle aria-hidden className="text-[#1DA851]" />
              Message {brand.tutorName} on WhatsApp
            </a>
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
      <div className={cn(SECTION, "grid gap-10 lg:grid-cols-[0.8fr_1.2fr]")}>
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
      className="bg-surface px-4 pb-16 sm:px-6 lg:pb-24"
    >
      <Reveal>
        <div className="relative mx-auto max-w-page overflow-hidden rounded-band bg-primary text-white shadow-lift">
          <PhotoBackground
            photo={BACKGROUNDS.cta}
            sizes="(min-width: 1248px) 1200px, 100vw"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-primary/85"
          />
          <div className="relative flex flex-col items-start gap-6 px-6 py-12 sm:px-12 sm:py-16 md:flex-row md:items-center md:justify-between">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 id="cta-title" className="text-title text-white">
                Try a free revision session
              </h2>
              <p className="text-lead text-white/90">
                See how we teach before you enroll. Message us on WhatsApp and
                we&apos;ll send you the next session.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row md:flex-col lg:flex-row">
              <a
                href={whatsappLink(FREE_SESSION_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "gold", size: "lg" })}
              >
                <MessageCircle aria-hidden />
                Chat on WhatsApp
              </a>
              <Link
                href="/courses"
                className={buttonVariants({
                  variant: "outline-white",
                  size: "lg",
                })}
              >
                Browse courses
                <ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
