"use client";

import { Play } from "lucide-react";
import { useState } from "react";

/**
 * Click-to-load video: shows a light poster first, so the page doesn't load the
 * video player (and its scripts) until the student asks for it.
 */
export function PreviewPlayer({ src, title }: { src: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-card bg-ink">
      {playing ? (
        <iframe
          src={src.replace("autoplay=false", "autoplay=true")}
          title={title}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-white outline-none focus-visible:ring-4 focus-visible:ring-primary/50 focus-visible:ring-inset"
          aria-label={`Play free preview: ${title}`}
        >
          <span
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(30_58_138/0.7),transparent_60%),radial-gradient(circle_at_85%_90%,rgb(245_181_36/0.14),transparent_50%)]"
          />
          <span className="relative flex size-16 items-center justify-center rounded-full bg-white shadow-lift transition-transform duration-150 group-hover:scale-105">
            <Play
              aria-hidden
              className="ml-1 size-7 fill-primary text-primary"
            />
          </span>
          <span className="relative px-6 text-center text-sm font-semibold text-white/90">
            {title}
          </span>
        </button>
      )}
    </div>
  );
}
