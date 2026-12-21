import { CheckCircle2Icon } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { brand } from "@/config/brand";

const POINTS = [
  "Video lessons and PDF notes for your exact module",
  "Live revision classes before exams",
  "Pay by bank deposit, no card needed",
];

/** Brand panel shown beside auth forms on large screens. */
function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden rounded-band bg-primary p-10 text-white lg:flex lg:flex-col lg:justify-between">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-white/5"
      />
      <Logo variant="white" />
      <div className="relative grid gap-6">
        <p className="font-heading text-3xl leading-tight font-semibold text-balance">
          {brand.tagline}
        </p>
        <ul className="grid gap-3">
          {POINTS.map((point) => (
            <li key={point} className="flex items-start gap-3 text-white/90">
              <CheckCircle2Icon
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-white"
              />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-sm text-white/70">
        For 1st and 2nd year university students in Sri Lanka.
      </p>
    </aside>
  );
}

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:py-12 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2 lg:items-stretch lg:py-10">
      <div className="flex flex-col justify-center">
        <div className="mx-auto w-full max-w-md rounded-card border bg-surface p-6 shadow-card sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          <header className="mb-6 grid gap-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-ink">
              {title}
            </h1>
            {description && (
              <p className="text-muted-foreground">{description}</p>
            )}
          </header>
          <div className="grid gap-4">{children}</div>
          {footer && (
            <div className="mt-6 border-t pt-3 text-center text-sm text-muted-foreground [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
              {footer}
            </div>
          )}
        </div>
      </div>
      <BrandPanel />
    </section>
  );
}

/** Placeholder for a form while its request-time data loads (no layout shift). */
export function AuthFormSkeleton({ google = false }: { google?: boolean }) {
  return (
    <div aria-hidden className="grid gap-4">
      {google && (
        <>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-4 w-full" />
        </>
      )}
      <Skeleton className="h-[72px] w-full" />
      <Skeleton className="h-[108px] w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}

export function AuthCardSkeleton() {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:py-12 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2 lg:py-10">
      <div className="flex flex-col justify-center">
        <div className="mx-auto grid w-full max-w-md gap-4">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-5 w-64" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
      <BrandPanel />
    </section>
  );
}
