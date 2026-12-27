import { Plus } from "lucide-react";

export type Faq = { q: string; a: string };

/** Accordion built on <details>: accessible and works without JavaScript. */
export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="flex flex-col gap-4">
      {items.map((f) => (
        <details
          key={f.q}
          className="group rounded-card border bg-surface shadow-card open:shadow-lift [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-card px-6 py-4 font-heading text-lg font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-primary/40">
            {f.q}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary transition-transform duration-200 group-open:rotate-45">
              <Plus aria-hidden className="size-4" />
            </span>
          </summary>
          <p className="px-6 pb-6 text-base text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
