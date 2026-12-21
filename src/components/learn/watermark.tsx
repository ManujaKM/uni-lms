"use client";

import { useEffect, useState } from "react";

/**
 * Moving watermark (student's name + phone) over the video, so screen
 * recordings can be traced back. It moves to a random spot every few seconds
 * and ignores clicks, so the player underneath still works.
 */
export function Watermark({ text }: { text: string }) {
  const [pos, setPos] = useState({ top: 8, left: 6 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setPos({ top: 4 + Math.random() * 78, left: 3 + Math.random() * 62 });
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      aria-hidden
      data-testid="watermark"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none"
    >
      <span
        style={{ top: `${pos.top}%`, left: `${pos.left}%` }}
        className="absolute rounded px-2 py-1 text-xs font-medium whitespace-nowrap text-white/45 transition-[top,left] duration-[2500ms] ease-in-out [text-shadow:0_1px_2px_rgb(0_0_0/0.7)] sm:text-sm"
      >
        {text}
      </span>
    </div>
  );
}
