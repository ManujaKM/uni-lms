"use client";

import { X } from "lucide-react";

export function DismissAnnouncement({
  barId,
  storageKey,
}: {
  barId: string;
  storageKey: string;
}) {
  return (
    <button
      type="button"
      aria-label="Dismiss announcement"
      onClick={() => {
        try {
          localStorage.setItem("modulo:announcement", storageKey);
        } catch {
          // Private mode or storage blocked: it just hides for this page view.
        }
        document.getElementById(barId)?.setAttribute("data-hidden", "");
      }}
      className="absolute top-0 right-0 flex size-11 items-center justify-center text-gold/90 hover:text-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none focus-visible:ring-inset"
    >
      <X aria-hidden className="size-4" />
    </button>
  );
}
