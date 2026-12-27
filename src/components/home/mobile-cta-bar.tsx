"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { whatsappLink } from "@/config/brand";
import { cn } from "@/lib/utils";

/**
 * Phones only (< 768px): a bottom bar with "Browse courses" + WhatsApp once the
 * hero has scrolled away, hidden again while the footer is on screen. While it
 * shows, body[data-mobile-cta] hides the floating WhatsApp button (globals.css)
 * so the two never overlap.
 */
export function MobileCtaBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.querySelector("[data-header-overlay]");
    const footer = document.querySelector("footer");
    if (!hero || !footer) return;
    let heroVisible = true;
    let footerVisible = false;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) heroVisible = e.isIntersecting;
        if (e.target === footer) footerVisible = e.isIntersecting;
      }
      setShow(!heroVisible && !footerVisible);
    });
    io.observe(hero);
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => {
      if (show && mq.matches) document.body.dataset.mobileCta = "";
      else delete document.body.dataset.mobileCta;
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      delete document.body.dataset.mobileCta;
    };
  }, [show]);

  return (
    <div
      inert={!show}
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-ink/95 px-4 pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md motion-safe:transition-transform motion-safe:duration-200 md:hidden",
        show ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="flex items-center gap-4">
        <Link
          href="/courses"
          className={cn(
            buttonVariants({ variant: "white", size: "lg" }),
            "flex-1",
          )}
        >
          Browse courses
          <ArrowRight aria-hidden />
        </Link>
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#1DA851] text-white focus-visible:ring-4 focus-visible:ring-[#1DA851]/40 focus-visible:outline-none"
        >
          <MessageCircle aria-hidden className="size-6" />
        </a>
      </div>
    </div>
  );
}
