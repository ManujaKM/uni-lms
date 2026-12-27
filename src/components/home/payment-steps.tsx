import {
  BadgeCheck,
  Landmark,
  MessageCircle,
  MousePointerClick,
  Upload,
} from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { whatsappLink } from "@/config/brand";
import { getSiteSettings } from "@/lib/settings/queries";

/** "How payment works": 4 steps; the approval time comes from settings. */
export async function PaymentSteps({
  className,
  band,
}: {
  className?: string;
  /** Home page band chain (alternating background, globals.css). */
  band?: "a" | "b";
}) {
  const { approvalHours } = await getSiteSettings();
  const steps = [
    {
      icon: MousePointerClick,
      title: "Choose your course",
      text: "Open the course and press Enroll.",
    },
    {
      icon: Landmark,
      title: "Deposit to our bank account",
      text: "Use the reference shown, at any branch or by online transfer.",
    },
    {
      icon: Upload,
      title: "Upload a photo of the slip",
      text: "A clear phone photo is enough.",
    },
    {
      icon: BadgeCheck,
      title: "Access opens",
      text: `Usually within ${approvalHours} hour${approvalHours === 1 ? "" : "s"} of uploading the slip.`,
    },
  ];
  return (
    <section
      aria-labelledby="payment-title"
      data-band={band}
      className={className}
    >
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading
            id="payment-title"
            eyebrow="Payment"
            title="How payment works"
          />
        </Reveal>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal
                delay={i * 60}
                className="flex h-full gap-4 rounded-card border bg-surface p-6 shadow-card lg:flex-col"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                    Step {i + 1}
                  </span>
                  <span className="font-heading text-base font-semibold text-foreground">
                    {title}
                  </span>
                  <span className="text-sm text-muted-foreground">{text}</span>
                </span>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          <Link
            href="/refund-policy"
            className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-2"
          >
            Refund policy
          </Link>
          <a
            href={whatsappLink(
              "Hi! I have a question about paying for a course.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-2"
          >
            <MessageCircle aria-hidden className="size-4" />
            Questions? WhatsApp us
          </a>
        </div>
      </div>
    </section>
  );
}
