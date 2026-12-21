import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AuthCard, AuthCardSkeleton } from "@/components/auth/auth-card";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { formatLkr } from "@/lib/courses/format";
import { getCourseBySlug } from "@/lib/courses/queries";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Enroll",
  robots: { index: false },
};

async function Enroll({ params }: PageProps<"/courses/[slug]/enroll">) {
  const { slug } = await params;
  // Signed-out visitors go to /login and come back here afterwards.
  await requireUser(`/courses/${slug}/enroll`);

  const detail = await getCourseBySlug(slug);
  if (!detail) notFound();
  const { course } = detail;

  const supabase = await createClient();
  const { data: enrolled } = await supabase.rpc("is_enrolled", {
    p_course_id: course.id,
  });

  if (enrolled) {
    return (
      <AuthCard title="You're already enrolled" description={course.title}>
        <Link
          href="/dashboard"
          className={cn(buttonVariants(), "h-11 w-full text-base")}
        >
          Go to my courses
        </Link>
      </AuthCard>
    );
  }

  // Payment (bank transfer slip / PayHere) is built in roadmap step 6.
  return (
    <AuthCard title="Enroll" description={course.title}>
      <p className="text-3xl font-semibold">{formatLkr(course.price_lkr)}</p>
      <p className="text-sm text-muted-foreground">
        Online payment and bank transfer are coming very soon.
      </p>
      <Link
        href={`/courses/${course.slug}`}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-11 w-full text-base",
        )}
      >
        Back to course
      </Link>
    </AuthCard>
  );
}

export default function EnrollPage(props: PageProps<"/courses/[slug]/enroll">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Enroll {...props} />
    </Suspense>
  );
}
