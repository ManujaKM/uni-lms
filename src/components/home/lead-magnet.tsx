import { FileText } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { eyebrowClass } from "@/components/ui/section-heading";
import { UNIVERSITIES } from "@/lib/auth/constants";
import { getSiteSettings } from "@/lib/settings/queries";

import { LeadForm } from "./lead-form";

/**
 * Free resource (lead magnet): title and description from settings. Hidden
 * until a PDF link is set at /admin/settings.
 */
export async function LeadMagnet({
  className,
  band,
}: {
  className?: string;
  /** Home page band chain (alternating background, globals.css). */
  band?: "a" | "b";
}) {
  const { leadMagnet } = await getSiteSettings();
  if (!leadMagnet.pdf_path || !leadMagnet.title) return null;
  return (
    <section
      aria-labelledby="lead-title"
      data-band={band}
      className={className}
    >
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24">
        <Reveal className="grid overflow-hidden rounded-band border bg-surface shadow-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col justify-center gap-4 bg-primary-soft p-6 sm:p-12">
            <span className="flex size-10 items-center justify-center rounded-full bg-surface text-primary">
              <FileText aria-hidden className="size-5" />
            </span>
            <p className={eyebrowClass()}>Free resource</p>
            <h2
              id="lead-title"
              className="text-title leading-tight font-bold text-foreground"
            >
              {leadMagnet.title}
            </h2>
            {leadMagnet.description && (
              <p className="text-base text-muted-foreground">
                {leadMagnet.description}
              </p>
            )}
          </div>
          <div className="p-6 sm:p-12">
            <LeadForm universities={UNIVERSITIES} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
