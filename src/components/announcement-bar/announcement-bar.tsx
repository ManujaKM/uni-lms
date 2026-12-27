import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { getActiveAnnouncement } from "@/lib/settings/queries";

import { DismissAnnouncement } from "./dismiss-button";

const BAR_ID = "announcement-bar";

/** Short, stable key for the text, so a new announcement shows again after a dismiss. */
function keyFor(text: string, href: string) {
  let h = 0;
  for (const ch of `${text}|${href}`)
    h = (Math.imul(31, h) + ch.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
}

/**
 * Slim navy bar above the header (text, link and end date from the
 * "announcement_bar" setting, /admin/settings). An inline script hides it before
 * the first paint when it was dismissed or its end date has passed, so it never
 * flashes or shifts the page.
 */
export async function AnnouncementBar() {
  const bar = await getActiveAnnouncement();
  if (!bar) return null;
  const key = keyFor(bar.text, bar.link_href);
  const external = bar.link_href.startsWith("https://");
  const hideScript = `try{var b=document.getElementById("${BAR_ID}"),e=b.getAttribute("data-ends");if((e&&Date.parse(e)<Date.now())||localStorage.getItem("modulo:announcement")===b.getAttribute("data-key"))b.setAttribute("data-hidden","")}catch(x){}`;

  return (
    <>
      <div
        id={BAR_ID}
        data-key={key}
        data-ends={bar.ends_at ?? undefined}
        className="relative z-50 bg-primary text-gold data-hidden:hidden"
        suppressHydrationWarning
      >
        <div className="mx-auto flex min-h-11 max-w-page items-center justify-center gap-x-3 py-1.5 pr-12 pl-4 text-center text-[13px] leading-snug font-medium sm:px-12 sm:text-sm">
          <p className="flex flex-wrap items-center justify-center gap-x-2">
            <span>{bar.text}</span>
            {bar.link_href && bar.link_label && (
              <Link
                href={bar.link_href}
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:no-underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
              >
                {bar.link_label}
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            )}
          </p>
        </div>
        <DismissAnnouncement barId={BAR_ID} storageKey={key} />
      </div>
      <script dangerouslySetInnerHTML={{ __html: hideScript }} />
    </>
  );
}
