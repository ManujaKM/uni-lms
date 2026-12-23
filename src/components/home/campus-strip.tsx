import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { brand } from "@/config/brand";
import { CAMPUSES, type Campus } from "@/data/campuses";

/**
 * "Modules for students at": campus photo cards. A scroll-snap row on
 * phones, six columns on desktop. No university logos.
 */
export function CampusStrip() {
  return (
    <section aria-labelledby="campus-title" className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 pt-4 pb-10 sm:px-6 lg:pb-14">
        <h2
          id="campus-title"
          className="text-sm font-semibold tracking-wide text-primary uppercase"
        >
          Modules for students at
        </h2>
        <ul className="-mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pt-1 pb-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-1 [&::-webkit-scrollbar]:hidden">
          {CAMPUSES.map((c) => (
            <li
              key={c.slug}
              className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto"
            >
              <CampusCard campus={c} />
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          {brand.name} is an independent tutoring service and is not affiliated
          with any university.
        </p>
      </div>
    </section>
  );
}

function CampusCard({ campus }: { campus: Campus }) {
  return (
    <Link
      href={`/courses?university=${encodeURIComponent(campus.filterValue)}`}
      className="group relative block aspect-[4/5] card-lift overflow-hidden rounded-card bg-primary shadow-card focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:outline-none"
      data-testid="campus-card"
    >
      {/* Always drawn underneath, so a missing or failed photo still looks right. */}
      <BuildingArt />
      {campus.imagePath && (
        <Image
          src={campus.imagePath}
          // The card's text names the campus; the photo is decoration.
          alt=""
          fill
          sizes="(min-width: 1152px) 176px, (min-width: 1024px) 15vw, (min-width: 640px) 30vw, 44vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-ink via-ink/60 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3 sm:p-3.5">
        <span className="font-heading text-[15px] leading-tight font-semibold text-balance text-white">
          {campus.name}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-white/90">
          View courses
          <ArrowRight
            aria-hidden
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

/** Faint line drawing of a campus building, for cards without a photo. */
function BuildingArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      className="absolute inset-0 size-full text-white/20"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* sun + clouds */}
      <circle cx="122" cy="34" r="10" />
      <path d="M22 40h22M30 46h22" strokeLinecap="round" />
      {/* main block with pediment and columns */}
      <path d="M30 78 80 52l50 26" />
      <path d="M34 78h92v8H34z" />
      <path d="M42 86v52M58 86v52M74 86v52M86 86v52M102 86v52M118 86v52" />
      <path d="M30 138h100v8H30zM24 146h112v6H24z" />
      {/* door */}
      <path d="M74 152v-14h12v14" />
      {/* side wings */}
      <path d="M4 152v-44h20v44M136 152v-44h20v44" />
      <path d="M9 116h10M9 126h10M9 136h10M141 116h10M141 126h10M141 136h10" />
      {/* palms */}
      <path d="M14 152c0-14 2-22 6-30M20 122c-6-4-12-3-16 1M20 122c5-5 11-5 15-2M20 122c-2-6-7-8-12-8" />
      <path d="M146 152c0-12-1-20-4-26M142 126c5-4 10-3 14 0M142 126c-5-4-10-4-14-1" />
      {/* ground */}
      <path d="M0 152h160" />
    </svg>
  );
}
