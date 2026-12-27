import type { Metadata } from "next";
import Link from "next/link";

import { StatusPage } from "@/components/feedback/status-page";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="We couldn't find that page"
      description="The link may be old, or the course may have moved. Try the course list, or go back to the home page."
      actions={
        <>
          <Link
            href="/courses"
            className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
          >
            Browse courses
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Go to home
          </Link>
        </>
      }
      footnote={
        <>
          Looking for something specific?{" "}
          <a
            href={whatsappLink("Hi! I couldn't find a page on the website.")}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Ask us on WhatsApp
          </a>
        </>
      }
    />
  );
}
