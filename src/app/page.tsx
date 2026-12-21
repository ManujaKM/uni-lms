import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:px-6 sm:py-24">
      <p className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
        For 1st &amp; 2nd year university students
      </p>
      <h1 className="max-w-2xl font-heading text-3xl font-semibold tracking-tight sm:text-5xl">
        Pass your university modules with confidence.
      </h1>
      <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
        {siteConfig.description}
      </p>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link
          href="/courses"
          className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}
        >
          Browse courses
        </Link>
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 px-5 text-base",
          )}
        >
          Login
        </Link>
      </div>
    </section>
  );
}
