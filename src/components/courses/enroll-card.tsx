import {
  ArrowRight,
  CalendarClock,
  Check,
  FileText,
  Landmark,
  MessageCircle,
  PlayCircle,
  Smartphone,
} from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { whatsappLink } from "@/config/brand";
import { formatLkr } from "@/lib/courses/format";
import { enrollPath } from "@/lib/courses/paths";
import { cn } from "@/lib/utils";

export type LessonCounts = { video: number; pdf: number; live: number };

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

/** Desktop sidebar card: price, access, enroll button, what's included. */
export function EnrollCard({
  slug,
  title,
  price,
  counts,
  hasPreview,
}: {
  slug: string;
  title: string;
  price: number;
  counts: LessonCounts;
  hasPreview: boolean;
}) {
  const includes = [
    counts.video > 0 && {
      icon: PlayCircle,
      text: plural(counts.video, "video lesson", "video lessons"),
    },
    counts.pdf > 0 && {
      icon: FileText,
      text: plural(counts.pdf, "PDF note", "PDF notes"),
    },
    counts.live > 0 && {
      icon: CalendarClock,
      text: plural(counts.live, "live revision class", "live revision classes"),
    },
    { icon: Smartphone, text: "Watch on your phone or laptop" },
  ].filter(Boolean) as { icon: typeof Check; text: string }[];

  return (
    <div className="flex flex-col gap-5 rounded-card border bg-surface p-6 shadow-lift">
      <div>
        <p className="font-heading text-[34px] leading-none font-bold tracking-tight text-ink">
          {formatLkr(price)}
        </p>
        <p className="mt-2 text-[15px] font-medium text-muted-foreground">
          One payment · 6 months access
        </p>
      </div>
      {/* Server-side checks happen on /enroll: signed-out users go to /login. */}
      <Link
        href={enrollPath(slug)}
        className={cn(buttonVariants({ size: "lg" }), "w-full")}
      >
        <Landmark aria-hidden />
        Enroll by bank deposit
      </Link>
      {hasPreview && (
        <a
          href="#preview"
          className={cn(
            buttonVariants({ variant: "secondary", size: "lg" }),
            "w-full",
          )}
        >
          <PlayCircle aria-hidden />
          Watch free preview
        </a>
      )}
      <div className="border-t pt-5">
        <p className="mb-3 text-sm font-semibold text-ink">
          What&apos;s included
        </p>
        <ul className="flex flex-col gap-2.5 text-[15px] text-ink">
          {includes.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5">
              <Icon aria-hidden className="size-4 shrink-0 text-primary" />
              {text}
            </li>
          ))}
          <li className="flex items-center gap-2.5">
            <Check aria-hidden className="size-4 shrink-0 text-primary" />
            Course announcements and updates
          </li>
        </ul>
      </div>
      <a
        href={whatsappLink(`Hi! I have a question about ${title}.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-muted-foreground hover:text-primary-hover"
      >
        <MessageCircle aria-hidden className="size-4 text-[#1DA851]" />
        Questions? Ask us on WhatsApp
      </a>
    </div>
  );
}

/** Phones: price + enroll pinned to the bottom of the screen. */
export function MobileEnrollBar({
  slug,
  price,
}: {
  slug: string;
  price: number;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-surface/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(14_21_48/0.08)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <div>
          <p className="font-heading text-xl leading-tight font-bold text-ink">
            {formatLkr(price)}
          </p>
          <p className="text-[13px] text-muted-foreground">6 months access</p>
        </div>
        <Link
          href={enrollPath(slug)}
          className={cn(buttonVariants({ size: "lg" }), "px-6")}
        >
          Enroll now
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </div>
  );
}
