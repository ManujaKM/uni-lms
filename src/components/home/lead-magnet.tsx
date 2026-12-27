import { FileText } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { UNIVERSITIES } from "@/lib/auth/constants";
import { getSiteSettings } from "@/lib/settings/queries";

import { LeadForm } from "./lead-form";

/**
 * Free resource (lead magnet): title and description from settings. Hidden
 * until a PDF link is set at /admin/settings.
 */
export async function LeadMagnet({ className }: { className?: string }) {
  const { leadMagnet } = await getSiteSettings();
  if (!leadMagnet.pdf_path || !leadMagnet.title) return null;
  return (
    <section aria-labelledby="lead-title" className={className}>
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-20">
        <Reveal className="grid overflow-hidden rounded-band border bg-surface shadow-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col justify-center gap-4 bg-primary-soft p-6 sm:p-10">
            <span className="flex size-12 items-center justify-center rounded-card bg-primary text-white">
              <FileText aria-hidden className="size-6" />
            </span>
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">
              Free resource
            </p>
            <h2
              id="lead-title"
              className="font-heading text-2xl leading-tight font-bold text-ink sm:text-3xl"
            >
              {leadMagnet.title}
            </h2>
            {leadMagnet.description && (
              <p className="text-[15px] text-muted-foreground">
                {leadMagnet.description}
              </p>
            )}
          </div>
          <div className="p-6 sm:p-10">
            <LeadForm universities={UNIVERSITIES} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
