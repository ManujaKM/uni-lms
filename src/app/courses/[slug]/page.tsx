import {
  BookOpen,
  CalendarClock,
  Check,
  ChevronRight,
  GraduationCap,
  PlayCircle,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { TrackEvent } from "@/components/analytics/track-event";
import { Curriculum } from "@/components/courses/curriculum";
import {
  EnrollCard,
  MobileEnrollBar,
  type LessonCounts,
} from "@/components/courses/enroll-card";
import { EnrolledPanel } from "@/components/courses/enrolled-panel";
import { InlinePreview } from "@/components/courses/inline-preview";
import { FaqList, type Faq } from "@/components/home/faq-list";
import { initialsOf } from "@/components/layout/nav-types";
import { JsonLd } from "@/components/seo/json-ld";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { brand } from "@/config/brand";
import {
  courseCodeLine,
  excerpt,
  semesterLabel,
  yearLabel,
} from "@/lib/courses/format";
import { getCourseBySlug, getPublishedSlugs } from "@/lib/courses/queries";
import { courseArt, courseKind } from "@/lib/courses/subject";
import { siteConfig } from "@/lib/site";

// Prebuild every published course. New courses render on first visit and are
// then cached. Cache Components needs at least one param, hence the fallback.
export async function generateStaticParams() {
  try {
    const slugs = await getPublishedSlugs();
    if (slugs.length > 0) return slugs.map((slug) => ({ slug }));
  } catch {
    // Supabase unreachable at build time: pages render on demand instead.
  }
  return [{ slug: "__placeholder__" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getCourseBySlug(slug);
  if (!detail) return { title: "Course not found", robots: { index: false } };

  const { course } = detail;
  const description =
    excerpt(course.description, 155) ||
    `${course.title} for ${course.university} ${yearLabel(course.year)} students.`;
  return {
    title: `${course.title} (${course.university})`,
    description,
    alternates: { canonical: `/courses/${course.slug}` },
    openGraph: {
      type: "website",
      title: course.title,
      description,
      url: `/courses/${course.slug}`,
      ...(course.thumbnail_url
        ? { images: [{ url: course.thumbnail_url }] }
        : {}),
    },
  };
}

const COURSE_FAQS: Faq[] = [
  {
    q: "How long can I access this course?",
    a: "6 months from the day your payment is approved, including every lesson added during that time.",
  },
  {
    q: "How do I pay?",
    a: "By bank deposit. Click Enroll, deposit the fee with your reference code, and upload a photo of the slip. We unlock the course once the deposit is confirmed.",
  },
  {
    q: "Can I watch on more than one device?",
    a: "Yes, you can be signed in on up to 2 devices at a time, such as your phone and a laptop.",
  },
  {
    q: "What if I miss a live class?",
    a: "Live revision classes are scheduled in the course, and the video lessons and notes are always there for you to revise.",
  },
];

export default async function CoursePage({
  params,
}: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const detail = await getCourseBySlug(slug);
  if (!detail) notFound();

  const { course, sections, lessonCount, previewCount } = detail;
  const lessons = sections.flatMap((s) => s.lessons);
  const firstPreview =
    lessons.find((l) => l.isFreePreview && l.type === "video") ??
    lessons.find((l) => l.isFreePreview && l.type !== "live");
  const counts: LessonCounts = { video: 0, pdf: 0, live: 0 };
  lessons.forEach((l) => counts[l.type]++);
  const art = courseArt(course);
  const codeLine = courseCodeLine(course);
  const intro = course.description?.split(/\n\s*\n/)[0];
  const learn = sections.map((s) => s.title).slice(0, 8);

  return (
    <article className="pb-24 lg:pb-0">
      <TrackEvent name="course_viewed" props={{ course: course.slug }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: course.title,
          description: excerpt(course.description, 500) || course.title,
          url: `${siteConfig.url}/courses/${course.slug}`,
          provider: {
            "@type": "Organization",
            name: brand.name,
            sameAs: siteConfig.url,
          },
          offers: {
            "@type": "Offer",
            price: course.price_lkr,
            priceCurrency: "LKR",
            category: course.price_lkr === 0 ? "Free" : "Paid",
          },
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: "Online",
          },
        }}
      />

      {/* Hero band in the course tint */}
      <header
        className="relative overflow-hidden border-b"
        style={{ backgroundColor: art.tint }}
      >
        <div
          aria-hidden
          className="absolute inset-0 [background-image:radial-gradient(rgb(11_21_51/0.07)_1px,transparent_1px)] [background-size:18px_18px]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 -bottom-10 font-heading text-[180px] leading-none font-bold text-primary opacity-[0.12] select-none sm:text-[240px]"
        >
          {art.symbol}
        </span>
        <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-10 sm:px-6 lg:pt-8 lg:pb-14">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-1 text-sm font-medium text-ink/70">
              <li>
                <Link
                  href="/courses"
                  className="rounded px-1 py-0.5 hover:text-ink hover:underline"
                >
                  Courses
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="size-4" />
              </li>
              <li>
                <Link
                  href={`/courses?university=${encodeURIComponent(course.university)}`}
                  className="rounded px-1 py-0.5 hover:text-ink hover:underline"
                >
                  {course.university}
                </Link>
              </li>
            </ol>
          </nav>
          <div className="flex max-w-3xl flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={
                  courseKind(course) === "Crash course" ? "gold" : "outline"
                }
                className="border-transparent"
              >
                {courseKind(course)}
              </Badge>
              {previewCount > 0 && (
                <Badge variant="gold">
                  <PlayCircle aria-hidden />
                  Free preview
                </Badge>
              )}
            </div>
            {codeLine && (
              <p
                className="text-sm font-semibold tracking-wide text-primary"
                data-testid="course-code"
              >
                {codeLine}
              </p>
            )}
            <h1 className="text-display">{course.title}</h1>
            {intro && (
              <p className="max-w-2xl text-lead text-ink/80">
                {excerpt(intro, 220)}
              </p>
            )}
            <ul className="flex flex-wrap gap-2 pt-1">
              <MetaChip icon={GraduationCap}>{course.university}</MetaChip>
              <MetaChip>
                {yearLabel(course.year)} · {semesterLabel(course.semester)}
              </MetaChip>
              <MetaChip icon={BookOpen}>
                {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
              </MetaChip>
              {counts.live > 0 && (
                <MetaChip icon={CalendarClock}>
                  {counts.live} live {counts.live === 1 ? "class" : "classes"}
                </MetaChip>
              )}
            </ul>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:items-start lg:py-14">
        <div className="flex min-w-0 flex-col gap-12">
          {/* Enrolled students: continue link + course announcements. */}
          <Suspense fallback={null}>
            <EnrolledPanel courseId={course.id} courseSlug={course.slug} />
          </Suspense>

          {learn.length > 0 && (
            <section aria-labelledby="learn" className="flex flex-col gap-5">
              <h2 id="learn" className="text-2xl font-bold">
                What you&apos;ll learn
              </h2>
              <ul className="grid gap-3 rounded-card border bg-surface p-6 shadow-card sm:grid-cols-2">
                {learn.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <Check aria-hidden className="size-3.5" strokeWidth={3} />
                    </span>
                    <span className="text-[16px] text-ink">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {firstPreview && (
            <section
              id="preview"
              aria-labelledby="preview-title"
              className="flex scroll-mt-24 flex-col gap-5"
            >
              <div>
                <h2 id="preview-title" className="text-2xl font-bold">
                  Try a free lesson
                </h2>
                <p className="mt-1 text-[16px] text-muted-foreground">
                  No account needed. See how the course is taught before you
                  enroll.
                </p>
              </div>
              <Suspense
                fallback={<Skeleton className="aspect-video rounded-card" />}
              >
                <InlinePreview
                  courseId={course.id}
                  courseSlug={course.slug}
                  lessonId={firstPreview.id}
                />
              </Suspense>
            </section>
          )}

          <section aria-labelledby="curriculum" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="curriculum" className="text-2xl font-bold">
                Curriculum
              </h2>
              <p className="text-[15px] text-muted-foreground">
                {sections.length}{" "}
                {sections.length === 1 ? "section" : "sections"} · {lessonCount}{" "}
                {lessonCount === 1 ? "lesson" : "lessons"}
                {previewCount > 0 && ` · ${previewCount} free`}
              </p>
            </div>
            <Curriculum courseSlug={course.slug} sections={sections} />
          </section>

          {course.description && (
            <section aria-labelledby="about" className="flex flex-col gap-4">
              <h2 id="about" className="text-2xl font-bold">
                About this course
              </h2>
              <div className="text-[16px] leading-relaxed whitespace-pre-line text-ink/85">
                {course.description}
              </div>
            </section>
          )}

          <TutorMini />

          <section aria-labelledby="course-faq" className="flex flex-col gap-5">
            <h2 id="course-faq" className="text-2xl font-bold">
              Common questions
            </h2>
            <FaqList items={COURSE_FAQS} />
          </section>
        </div>

        {/* Desktop: sticky enroll card. */}
        <aside className="hidden lg:sticky lg:top-24 lg:block">
          <EnrollCard
            slug={course.slug}
            title={course.title}
            price={course.price_lkr}
            counts={counts}
            hasPreview={Boolean(firstPreview)}
          />
        </aside>
      </div>

      <MobileEnrollBar slug={course.slug} price={course.price_lkr} />
    </article>
  );
}

function MetaChip({
  icon: Icon,
  children,
}: {
  icon?: typeof BookOpen;
  children: React.ReactNode;
}) {
  return (
    <li className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface/80 px-3.5 text-sm font-semibold text-ink shadow-card">
      {Icon && <Icon aria-hidden className="size-4 text-ink/70" />}
      {children}
    </li>
  );
}

function TutorMini() {
  const { tutor } = brand;
  return (
    <section
      aria-label="Your tutor"
      className="flex items-center gap-4 rounded-card border bg-surface p-5 shadow-card"
    >
      {tutor.photo ? (
        <Image
          src={tutor.photo}
          alt=""
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-card object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-card bg-primary-soft font-heading text-xl font-bold text-primary"
        >
          {initialsOf(tutor.name)}
        </span>
      )}
      <div>
        <p className="text-[13px] font-semibold tracking-wide text-primary uppercase">
          Your tutor
        </p>
        <p className="font-heading text-lg font-semibold text-ink">
          {tutor.name}
        </p>
        <p className="text-[15px] text-muted-foreground">{tutor.degree}</p>
      </div>
    </section>
  );
}
