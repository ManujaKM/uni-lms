import { getImageProps } from "next/image";

import type { Photo } from "@/data/photoCredits";

import { BuildingArt } from "./building-art";

/** Phones get the portrait crop below this width (matches the <source> media). */
const MOBILE_MEDIA = "(max-width: 767px)";

/**
 * Hero photo with art direction: a portrait crop on phones, the wide photo
 * from 768px. Slight colour boost, slow Ken Burns zoom (off under reduced
 * motion), and overlays tuned so the photo shows on the right while the text
 * on the left stays readable. Without a photo: navy gradient + line drawing.
 */
export function HeroBackground({ photo }: { photo: Photo | null }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-linear-to-br from-ink via-primary-hover to-primary">
        <BuildingArt className="absolute right-0 bottom-0 h-full w-auto max-w-none text-white/[0.07]" />
      </div>
      {photo && <HeroPicture photo={photo} />}
      {/* Phones and tablets (text spans the width): an even 80% wash. */}
      <div className="absolute inset-0 bg-ink/80 lg:hidden" />
      {/* Desktop: dark behind the headline, fading so the photo shows behind the preview card. */}
      <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(11_21_51/0.88)_0%,rgb(11_21_51/0.88)_45%,rgb(11_21_51/0.4)_60%,rgb(11_21_51/0.2)_72%,rgb(11_21_51/0.15)_100%)] lg:block" />
      {/* Behind the transparent header, so its white links stay readable over bright sky. */}
      <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-ink/80 to-transparent" />
      {/* Soft fade at the bottom so the wave divider blends in. */}
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink/60 to-transparent" />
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
