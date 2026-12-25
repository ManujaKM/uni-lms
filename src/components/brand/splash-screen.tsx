import { brand } from "@/config/brand";

import { LogoMark } from "./logo";

/**
 * Brand splash shown over the page on the first load of a visit: the logo pops
 * in on navy, a gold bar fills, then it fades away (about 1.3 s, CSS only, so it
 * disappears even if JavaScript fails). The inline script skips it for the rest
 * of the browser session, so it never repeats on later full page loads.
 * Styles: `.splash` in globals.css.
 */
const SKIP_SCRIPT = `try{var s=document.getElementById("splash");if(sessionStorage.getItem("modulo:splash")){s.setAttribute("data-skip","")}else{sessionStorage.setItem("modulo:splash","1")}}catch(e){}`;

export function SplashScreen() {
  return (
    <>
      <div id="splash" className="splash" aria-hidden suppressHydrationWarning>
        <div className="splash-logo flex flex-col items-center">
          <LogoMark inverted className="size-20 sm:size-24" />
          <span className="mt-5 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {brand.name}
          </span>
          <span className="mt-2 text-sm tracking-wide text-on-dark sm:text-base">
            {brand.tagline}
          </span>
          <span className="mt-6 block h-0.5 w-32 overflow-hidden rounded-full bg-white/15">
            <span className="splash-bar block h-full rounded-full bg-gold" />
          </span>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
    </>
  );
}
