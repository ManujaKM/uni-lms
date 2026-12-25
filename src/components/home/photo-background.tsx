import Image from "next/image";

import type { Photo } from "@/data/photoCredits";
import { cn } from "@/lib/utils";

import { BuildingArt } from "./building-art";

/**
 * Decorative section background: a photo (blur placeholder while it loads)
 * or, when the slot has none, a navy gradient with a faint campus drawing.
 * Put it first inside a `relative overflow-hidden` section and lay the
 * overlay and content on top.
 */
export function PhotoBackground({
  photo,
  preload = false,
  sizes = "100vw",
  imageClassName,
}: {
  photo: Photo | null;
  /** Only for the hero (the page's largest image). */
  preload?: boolean;
  sizes?: string;
  imageClassName?: string;
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* Always underneath, so a missing or failed photo still looks right. */}
      <div className="absolute inset-0 bg-linear-to-br from-ink via-primary-hover to-primary">
        <BuildingArt className="absolute right-0 bottom-0 h-full w-auto max-w-none text-white/[0.07]" />
      </div>
      {photo && (
        <Image
          src={photo.src}
          alt=""
          fill
          sizes={sizes}
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          placeholder="blur"
          blurDataURL={photo.blurDataURL}
          className={cn("object-cover", imageClassName)}
        />
      )}
    </div>
  );
}
