import { CheckIcon, PlayCircleIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { Curriculum } from "@/components/courses/curriculum";
import { EnrolledPanel } from "@/components/courses/enrolled-panel";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import {
  excerpt,
  formatLkr,
  semesterLabel,
  yearLabel,
} from "@/lib/courses/format";
import { getCourseBySlug, getPublishedSlugs } from "@/lib/courses/queries";
import { enrollPath } from "@/lib/courses/paths";
import { siteConfig, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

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

export default async function CoursePage({
  params,
}: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const detail = await getCourseBySlug(slug);
  if (!detail) notFound();

  const { course, sections, lessonCount, previewCount } = detail;
  const firstPreview = sections
    .flatMap((s) => s.lessons)
    .find((l) => l.isFreePreview && l.type !== "live");
  const counts = { video: 0, pdf: 0, live: 0 };
  sections.forEach((s) => s.lessons.forEach((l) => counts[l.type]++));

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: course.title,
          description: excerpt(course.description, 500) || course.title,
          url: `${siteConfig.url}/courses/${course.slug}`,
          provider: {
            "@type": "Organization",
            name: siteConfig.name,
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

      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-sm text-muted-foreground"
      >
        <Link href="/courses" className="underline-offset-4 hover:underline">
          Courses
        </Link>
        <span aria-hidden> / </span>
        <span>{course.university}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="grid gap-8">
          <header className="grid gap-3">
            <p className="text-sm font-medium text-muted-foreground">
              {course.university} · {yearLabel(course.year)} ·{" "}
              {semesterLabel(course.semester)}
            </p>
            <h1 className="font-heading text-2xl leading-tight font-semibold tracking-tight sm:text-4xl">
              {course.title}
            </h1>
          </header>

          {/* Enrolled students: continue link + course announcements. */}
          <Suspense fallback={null}>
            <EnrolledPanel courseId={course.id} courseSlug={course.slug} />
          </Suspense>

          {/* Mobile: price + enroll near the top. */}
          <div className="lg:hidden">
            <EnrollBox
              slug={course.slug}
              price={course.price_lkr}
              firstPreviewId={firstPreview?.id}
              counts={counts}
            />
          </div>

          {course.description && (
            <section aria-labelledby="about">
              <h2
                id="about"
                className="mb-3 font-heading text-xl font-semibold"
              >
                About this course
              </h2>
              <div className="leading-relaxed whitespace-pre-line text-muted-foreground">
                {course.description}
              </div>
            </section>
          )}

          <section aria-labelledby="curriculum">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2
                id="curriculum"
                className="font-heading text-xl font-semibold"
              >
                Curriculum
              </h2>
              <p className="text-sm text-muted-foreground">
                {sections.length}{" "}
                {sections.length === 1 ? "section" : "sections"} · {lessonCount}{" "}
                {lessonCount === 1 ? "lesson" : "lessons"}
                {previewCount > 0 && ` · ${previewCount} free`}
              </p>
            </div>
            <Curriculum courseSlug={course.slug} sections={sections} />
          </section>
        </div>

        {/* Desktop: sticky sidebar. */}
        <aside className="hidden lg:sticky lg:top-20 lg:block">
          <div className="overflow-hidden rounded-xl border">
            <CourseThumbnail course={course} priority />
            <div className="p-5">
              <EnrollBox
                slug={course.slug}
                price={course.price_lkr}
                firstPreviewId={firstPreview?.id}
                counts={counts}
                bare
              />
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}

function EnrollBox({
  slug,
  price,
  firstPreviewId,
  counts,
  bare = false,
}: {
  slug: string;
  price: number;
  firstPreviewId?: string;
  counts: { video: number; pdf: number; live: number };
  bare?: boolean;
}) {
  const includes = [
    counts.video > 0 &&
      `${counts.video} video ${counts.video === 1 ? "lesson" : "lessons"}`,
    counts.pdf > 0 &&
      `${counts.pdf} PDF ${counts.pdf === 1 ? "note" : "notes"}`,
    counts.live > 0 &&
      `${counts.live} live ${counts.live === 1 ? "class" : "classes"}`,
    "Watch on your phone or laptop",
  ].filter(Boolean) as string[];

  return (
    <div className={cn("grid gap-4", !bare && "rounded-xl border p-5")}>
      <p className="text-3xl font-semibold tracking-tight">
        {formatLkr(price)}
      </p>
      {/* Server-side check happens on /enroll: signed-out users are sent to /login. */}
      <Link
        href={enrollPath(slug)}
        className={cn(buttonVariants({ size: "lg" }), "h-12 w-full text-base")}
      >
        Enroll now
      </Link>
      {firstPreviewId && (
        <Link
          href={`/courses/${slug}/preview/${firstPreviewId}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-12 w-full text-base",
          )}
        >
          <PlayCircleIcon />
          Watch free preview
        </Link>
      )}
      <ul className="grid gap-2 text-sm">
        {includes.map((item) => (
          <li key={item} className="flex items-center gap-2">
            <CheckIcon className="size-4 text-emerald-600" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Questions?{" "}
        <a
          href={whatsappLink(
            `Hi! I have a question about the course: /courses/${slug}`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          Ask us on WhatsApp
        </a>
      </p>
    </div>
  );
}
