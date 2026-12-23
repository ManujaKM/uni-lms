import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";
import { brand } from "@/config/brand";
import { CAMPUSES, HERO_IMAGE } from "@/data/campuses";

export const metadata: Metadata = {
  title: "Photo credits",
  description: `Credits and licences for the campus photos on ${brand.name}.`,
  alternates: { canonical: "/photo-credits" },
};

type Credit = {
  key: string;
  label: string;
  credit: string;
  licence: string;
  licenceUrl: string | null;
  sourceUrl: string;
  changes: string | null;
};

function sourceName(url: string) {
  return /(^|\.)wikimedia\.org$/.test(new URL(url).hostname)
    ? "Wikimedia Commons"
    : "the original source";
}

/** Built from src/data/campuses.ts: add a photo there and it is listed here. */
function credits(): Credit[] {
  const list: Credit[] = CAMPUSES.flatMap((c) =>
    c.imagePath && c.credit && c.licence && c.sourceUrl
      ? [
          {
            key: c.slug,
            label: c.name,
            credit: c.credit,
            licence: c.licence,
            licenceUrl: c.licenceUrl,
            sourceUrl: c.sourceUrl,
            changes: c.changes,
          },
        ]
      : [],
  );
  if (HERO_IMAGE) {
    list.push({
      key: "hero",
      label: "Home page background",
      credit: HERO_IMAGE.credit,
      licence: HERO_IMAGE.licence,
      licenceUrl: HERO_IMAGE.licenceUrl,
      sourceUrl: HERO_IMAGE.sourceUrl,
      changes: null,
    });
  }
  return list;
}

export default function PhotoCreditsPage() {
  const list = credits();
  return (
    <LegalPage title="Photo credits" updated="December 2026">
      <p>
        The campus photos on our home page are used under the licences below.
        Thank you to the photographers who shared them. {brand.name} is an
        independent tutoring service and is not affiliated with any university.
      </p>
      {list.length === 0 ? (
        <p>No photos are in use right now.</p>
      ) : (
        <ul>
          {list.map((c) => (
            <li key={c.key}>
              <strong>{c.label}</strong>: photo by {c.credit},{" "}
              {c.licenceUrl ? (
                <a href={c.licenceUrl} rel="noopener noreferrer license">
                  {c.licence}
                </a>
              ) : (
                c.licence
              )}
              , via{" "}
              <a href={c.sourceUrl} rel="noopener noreferrer">
                {sourceName(c.sourceUrl)}
              </a>
              .{c.changes ? ` ${c.changes}` : ""}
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
