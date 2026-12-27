import { Mail, MessageCircle } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { brand, whatsappLink } from "@/config/brand";

// Cache Components (on in next.config.ts) forbids reading the clock during
// prerender, so the year is cached and refreshed daily.
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/#faq", label: "FAQ" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/credits", label: "Photo credits" },
];

const linkClass =
  "inline-flex min-h-11 items-center text-base text-muted-foreground transition-colors duration-150 hover:text-primary-hover sm:min-h-9";

export async function SiteFooter() {
  const year = await currentYear();

  return (
    <footer className="border-t bg-surface">
      <div className="mx-auto grid max-w-page grid-cols-2 gap-x-6 gap-y-12 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
          <Logo href="/" className="min-h-11 self-start" />
          <p className="max-w-xs text-base text-muted-foreground">
            {brand.tagline} Video lessons, notes and live revision classes for
            university students in Sri Lanka.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col">
          <h2 className="mb-2 font-heading text-sm font-semibold tracking-wide text-foreground uppercase">
            Explore
          </h2>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col">
          <h2 className="mb-2 font-heading text-sm font-semibold tracking-wide text-foreground uppercase">
            Contact
          </h2>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} gap-2`}
          >
            <MessageCircle aria-hidden className="size-4 text-[#1DA851]" />
            WhatsApp us
          </a>
          {brand.email && (
            <a href={`mailto:${brand.email}`} className={`${linkClass} gap-2`}>
              <Mail aria-hidden className="size-4" />
              {brand.email}
            </a>
          )}
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-page px-4 py-6 text-sm text-muted-foreground sm:px-6">
          © {year} {brand.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
