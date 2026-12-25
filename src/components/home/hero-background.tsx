import { getImageProps } from "next/image";

import type { Photo } from "@/data/photoCredits";

import { BuildingArt } from "./building-art";

/** Phones get the portrait crop below this width (matches the <source> media). */
const MOBILE_MEDIA = "(max-width: 767px)";

/**
 * Hero photo with art direction: a portrait crop on phones, the wide photo
 * from 768px. Slight colour boost, slow Ken Burns zoom (off under reduced
 * motion). Overlays keep the centred text readable: an even 80% wash on phones
 * and tablets; on desktop a radial gradient, darkest behind the text (75%) and
 * lighter at the edges (45%), where the photo shows. Without a photo: navy
 * gradient + line drawing.
 */
export function HeroBackground({ photo }: { photo: Photo | null }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-linear-to-br from-ink via-primary-hover to-primary">
        <BuildingArt className="absolute right-0 bottom-0 h-full w-auto max-w-none text-white/[0.07]" />
      </div>
      {photo && <HeroPicture photo={photo} />}
      <div className="absolute inset-0 bg-ink/80 lg:hidden" />
      <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_60%_65%_at_50%_50%,rgb(11_21_51/0.75)_0%,rgb(11_21_51/0.75)_45%,rgb(11_21_51/0.45)_100%)] lg:block" />
      {/* Behind the transparent header, so its white links stay readable over bright sky. */}
      <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-ink/80 to-transparent" />
      {/* Bottom fade so the wave divider blends in. */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink/70 to-transparent" />
    </div>
  );
}

function HeroPicture({ photo }: { photo: Photo }) {
  const common = { alt: "", sizes: "100vw" };
  const { props: desktop } = getImageProps({
    ...common,
    src: photo.src,
    width: photo.width,
    height: photo.height,
    placeholder: "blur",
    blurDataURL: photo.blurDataURL,
    loading: "eager",
    fetchPriority: "high",
  });
  const mobileSrcSet = photo.mobile
    ? getImageProps({
        ...common,
        src: photo.mobile.src,
        width: photo.mobile.width,
        height: photo.mobile.height,
      }).props.srcSet
    : undefined;
  return (
    <picture>
      {mobileSrcSet && (
        // Under an 80% wash on phones: a slightly smaller file looks the same and loads faster.
        <source media={MOBILE_MEDIA} srcSet={mobileSrcSet} sizes="75vw" />
      )}
      <img
        {...desktop}
        alt=""
        // width/height attributes stay for the aspect hint; CSS makes it cover.
        className="absolute inset-0 size-full object-cover brightness-105 saturate-115 motion-safe:animate-ken-burns"
      />
    </picture>
  );
}
