import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { brand } from "@/config/brand";
import { PHOTO_CREDITS } from "@/data/photoCredits";

export const metadata: Metadata = {
  title: "Photo credits",
  description: `Credits and licences for the photos on ${brand.name}.`,
  alternates: { canonical: "/credits" },
};

function sourceName(url: string) {
  return /(^|\.)wikimedia\.org$/.test(new URL(url).hostname)
    ? "Wikimedia Commons"
    : "the original source";
}

/** Built from src/data/photoCredits.ts: add a photo there and it is listed here. */
export default function CreditsPage() {
  return (
    <LegalPage title="Photo credits" updated="December 2026">
      <p>
        The photos on our home page are used under the licences below. Thank you
        to the photographers who shared them. {brand.name} is an independent
        tutoring service and is not affiliated with any university.
      </p>
      {PHOTO_CREDITS.length === 0 ? (
        <p>No photos are in use right now.</p>
      ) : (
        <ul>
          {PHOTO_CREDITS.map((p) => (
            <li key={p.src}>
              <strong>{p.usedFor}</strong>:{" "}
              {p.author && p.sourceUrl ? (
                <>
                  &ldquo;
                  <a href={p.sourceUrl} rel="noopener noreferrer">
                    {p.title ?? "photo"}
                  </a>
                  &rdquo; by {p.author},{" "}
                  {p.licenceUrl ? (
                    <a href={p.licenceUrl} rel="noopener noreferrer license">
                      {p.licence}
                    </a>
                  ) : (
                    p.licence
                  )}
                  , via {sourceName(p.sourceUrl)}.
                  {p.changes ? ` ${p.changes}` : ""}
                </>
              ) : (
                <>photo supplied to {brand.name}; credit to be added.</>
              )}
            </li>
          ))}
        </ul>
      )}
      <p>
        Cards without a photo show an illustration. If you took a photo of your
        campus and would like it featured (with credit), message us on WhatsApp.
      </p>
    </LegalPage>
  );
}
