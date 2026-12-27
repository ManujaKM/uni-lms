"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

import { whatsappLink } from "@/config/brand";
import { cn } from "@/lib/utils";

/** Public pages only: not in the player, dashboard, admin, enroll or auth flows. */
function isPublicPage(pathname: string) {
  return (
    pathname === "/" ||
    pathname.startsWith("/courses") ||
    ["/terms", "/privacy", "/refund-policy"].includes(pathname)
  );
}

export function WhatsAppFab() {
  const pathname = usePathname();
  if (!isPublicPage(pathname)) return null;
  // Course pages have a sticky enroll bar at the bottom on phones.
  const raised = /^\/courses\/[^/]+$/.test(pathname);
  return (
    <aside aria-label="Chat with us" data-whatsapp-fab>
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className={cn(
          "fixed right-4 z-30 flex size-14 items-center justify-center rounded-full bg-[#1DA851] text-white shadow-lift transition-transform duration-150 hover:scale-105 focus-visible:ring-4 focus-visible:ring-[#1DA851]/40 focus-visible:outline-none sm:right-6 sm:bottom-6",
          raised ? "bottom-24 lg:bottom-6" : "bottom-4",
        )}
      >
        <MessageCircle aria-hidden className="size-7" />
      </a>
    </aside>
  );
}
