"use client";

import { MaximizeIcon, MinimizeIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Watermark } from "./watermark";

/**
 * Bunny Stream embed (signed URL from the server) with the watermark on top.
 *
 * The iframe is not allowed to go fullscreen by itself: that would cover the
 * watermark. Our button makes the whole wrapper (video + watermark)
 * fullscreen instead, or fills the window where the Fullscreen API is not
 * available (iPhone).
 */
export function VideoPlayer({
  src,
  title,
  watermark,
}: {
  src: string;
  title: string;
  watermark: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fillWindow, setFillWindow] = useState(false);

  useEffect(() => {
    const onChange = () =>
      setIsFullscreen(document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  async function toggle() {
    const el = ref.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    if (fillWindow) {
      setFillWindow(false);
      return;
    }
    if (document.fullscreenEnabled && el.requestFullscreen) {
      try {
        await el.requestFullscreen();
        // Phones: turn sideways where the browser allows it.
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (o: string) => Promise<void>;
        };
        await orientation.lock?.("landscape").catch(() => {});
        return;
      } catch {
        // fall through to filling the window
      }
    }
    setFillWindow(true);
  }

  const expanded = isFullscreen || fillWindow;

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden bg-black",
        fillWindow
          ? "fixed inset-0 z-50"
          : "aspect-video rounded-xl [&:fullscreen]:rounded-none",
      )}
    >
      <iframe
        src={src}
        title={title}
        allow="accelerometer; gyroscope; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 size-full border-0"
      />
      <Watermark text={watermark} />
      <button
        type="button"
        onClick={toggle}
        aria-label={expanded ? "Exit full screen" : "Full screen"}
        className="absolute top-2 right-2 z-20 flex size-11 items-center justify-center rounded-lg bg-black/50 text-white hover:bg-black/70 focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
      >
        {expanded ? (
          <MinimizeIcon className="size-5" />
        ) : (
          <MaximizeIcon className="size-5" />
        )}
      </button>
    </div>
  );
}
