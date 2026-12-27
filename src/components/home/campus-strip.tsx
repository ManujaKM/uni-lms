import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { brand } from "@/config/brand";
import { CAMPUSES, type Campus } from "@/data/campuses";

import { BuildingArt } from "./building-art";

/**
 * "Modules for students at": campus photo cards. A scroll-snap row on
 * phones, six columns on desktop. No university logos.
 */
export function CampusStrip({ band }: { band?: "a" | "b" }) {
  return (
    <section aria-labelledby="campus-title" data-band={band}>
      <div className="mx-auto max-w-page px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading
            id="campus-title"
            eyebrow="Universities"
            title="Modules for students at"
          />
        </Reveal>
        <ul className="-mx-4 mt-8 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto px-4 pt-1 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-1 [&::-webkit-scrollbar]:hidden">
          {CAMPUSES.map((c) => (
            <li
              key={c.slug}
              className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto"
            >
              <CampusCard campus={c} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">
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
      {campus.photo && (
        <Image
          src={campus.photo.src}
          placeholder="blur"
          blurDataURL={campus.photo.blurDataURL}
          // The card's text names the campus; the photo is decoration.
          alt=""
          fill
          sizes="(min-width: 1200px) 184px, (min-width: 1024px) 15vw, (min-width: 640px) 30vw, 44vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-ink via-ink/60 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 sm:p-4">
        <span className="font-heading text-base leading-tight font-semibold text-balance text-white">
          {campus.name}
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-white/90">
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
