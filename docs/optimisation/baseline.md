# Performance baseline (step 1 of optimisation)

Measured on 22 December 2026, **before any optimisation**, so later steps can be compared with it.

- **Site:** production, https://uni-lms-ten.vercel.app (commit `f911e34`, before analytics and Sentry were added).
- **Lighthouse:** 12.8.2, mobile preset: simulated slow 4G (150 ms round trip, about 1.6 Mbps) and a 4× slower CPU. Each page was run 3 times, and the table shows the median run (by Performance score).
- **Enroll page:** tested signed in as the demo student `demo.new`, using `/enroll/ucsc-programming-fundamentals-c`.
- **JS sizes:** from `next build` (Turbopack), measured on the same commit.

## Lighthouse (mobile)

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | JS size (transferred) |
|---|---|---|---|---|---|---|---|
| Home `/` | 97 | 100 | 96 | 100 | 2.64 s | 0 | 222 KB |
| Courses `/courses` | 98 | 100 | 100 | 100 | 2.45 s | 0 | 239 KB |
| Course page `/courses/ucsc-data-structures-and-algorithms` | 97 | 100 | 100 | 100 | 2.62 s | 0 | 253 KB |
| Enroll `/enroll/ucsc-programming-fundamentals-c` (signed in) | 96 | 100 | 100 | 63* | 2.58 s | 0 | 236 KB |
| Login `/login` | 98 | 100 | 100 | 100 | 2.46 s | 0 | 235 KB |

\* The enroll page is `noindex` on purpose: it's private and per student, so SEO 63 is expected and fine.

Performance scores across the 3 runs: home 97/97/97, courses 97/98/99, course 96/97/97, enroll 94/96/97, login 98/98/98.

### Supporting metrics (median runs)

| Page | FCP | LCP | LCP time before HTML arrives | LCP render delay | Speed Index | TBT | Total page weight | Unused JS (Lighthouse estimate) |
|---|---|---|---|---|---|---|---|---|
| Home | 1.10 s | 2.64 s | 0.69 s | 1.95 s | 1.3 s | 0 ms | 333 KB | 69 KB |
| Courses | 0.95 s | 2.45 s | 0.65 s | 1.80 s | 1.8 s | 11 ms | 351 KB | 71 KB |
| Course page | 1.05 s | 2.62 s | 0.67 s | 1.95 s | 1.4 s | 22 ms | 382 KB | 72 KB |
| Enroll | 1.00 s | 2.58 s | 0.70 s | 1.88 s | 3.0 s | 0 ms | 346 KB | 64 KB |
| Login | 0.96 s | 2.46 s | 0.66 s | 1.80 s | 1.4 s | 6 ms | 356 KB | 71 KB |

The server itself answers in 70–90 ms, and both web fonts (69 KB) have finished loading by about 0.55 s.

## JavaScript from `next build`

### The 10 largest JS chunks

Contents come from the source maps and are shown as a share of each chunk's raw size.

| # | Chunk | gzip | raw | What's inside | Used by |
|---|---|---|---|---|---|
| 1 | `30-qwriy6uejf.js` | 72.1 KB | 229 KB | React DOM and the Next.js client runtime | all 29 pages |
| 2 | `2hs20tueah3qh.js` | 70.8 KB | 264 KB | Supabase browser client (auth-js 39%, realtime-js 13%, phoenix 10%, storage) | `/admin/courses/[courseId]/lessons/new` and `/lessons/[lessonId]` (browser PDF upload) |
| 3 | `0e6r9ircr-ln5.js` | 48.6 KB | 141 KB | Base UI (73%), Floating UI | 28 pages, all except the global error page |
| 4 | `1qs0w0cog5na3.js` | 46.7 KB | 168 KB | Next.js client runtime (router) | all 29 pages |
| 5 | `3m8e6jdmjoi-b.js` | 31.6 KB | 109 KB | zod (97%) | the 4 admin course/lesson editor pages |
| 6 | `1lke8fejqmkia.js` | 12.4 KB | 35 KB | slip upload form, image shrinking, Base UI | `/enroll/[courseSlug]` |
| 7 | `1sy5etqkblndy.js` | 10.4 KB | 25 KB | `cn` (Tailwind class merging) | 28 pages |
| 8 | `0r508c9bty_1g.js` | 10.2 KB | 28 KB | course filters and course cards | `/courses` |
| 9 | `1xit0f1l1vuvc.js` | 10.1 KB | 25 KB | header menus (Base UI, Floating UI) | 28 pages |
| 10 | `2zhxhhndhjbo6.js` | 9.4 KB | 25 KB | payment review actions | `/admin/payments/[paymentId]` |

### First-load JS per page (gzip)

"Before" is the baseline above. "After" is this commit, which adds analytics, Speed Insights and Sentry.

| Page | Before | After | Change |
|---|---|---|---|
| `/` | 213.7 KB | 218.2 KB | +4.5 KB |
| `/courses` | 223.6 KB | 228.3 KB | +4.7 KB |
| `/courses/[slug]` | 219.6 KB | 224.8 KB | +5.2 KB |
| `/enroll/[courseSlug]` | 220.3 KB | 225.3 KB | +5.0 KB |
| `/login` | 214.2 KB | 218.8 KB | +4.6 KB |
| `/learn/[courseSlug]/[lessonId]` | 221.2 KB | 226.4 KB | +5.2 KB |
| `/dashboard` | 216.8 KB | 221.4 KB | +4.6 KB |

The browser Sentry SDK is not part of this first load:

- It is a separate 37 KB (gzip) chunk, loaded only when the browser is idle and only if `SENTRY_DSN` is set.
- Loaded the default way, Sentry and the analytics scripts together added about 80 KB to every page (home: 294 KB). That's why the SDK is lazy-loaded.

## Top 5 problems, by impact

1. **The main content shows late on phones: LCP is about 2.5–2.6 s on every page.** Google's "good" limit is 2.5 s.
   - The HTML arrives by about 0.7 s and fonts by about 0.55 s.
   - About 1.8–1.95 s of the LCP is "render delay": the main text has arrived but waits to be painted. FCP is about 1.0 s.
   - So the delay isn't the network or the server. Something on the page holds back the largest element: likely JavaScript (hydration) or the streamed and animated parts (the scroll-reveal fade-ins, the large decorative symbol on the course page).
   - This is the biggest single lever for perceived speed.
2. **React hydration error #418 on the production home page,** in all 3 Lighthouse runs and in a plain browser visit.
   - The server HTML doesn't match what the browser renders, so React throws away that part of the page and rebuilds it in the browser. That means extra CPU work on phones, possible flicker, and it likely adds to problem 1.
   - It doesn't happen locally (dev, production build, or a UTC server).
   - That points at stale cached HTML on Vercel that no longer matches fresh data (for example course lesson counts). It needs checking once Sentry is on, since Sentry will capture it.
3. **Every page ships about 214 KB gzip (about 670 KB raw) of JavaScript, and Lighthouse finds about 70 KB unused on each page.**
   - About 119 KB of it is React and Next.js itself, which can't be removed.
   - The biggest avoidable part is **Base UI + Floating UI (about 59 KB gzip, chunks 3 and 9)**. It loads on 28 of 29 pages only for the header's user dropdown and mobile drawer. A lighter menu, or loading it on first tap, would cut first-load JS by about a quarter.
4. **The enroll page is slow to fill in: Speed Index 3.0 s,** about twice the other pages.
   - It's fully dynamic: the student, the course, the payment state and the bank details are read per request, so nothing can be served from cache.
   - Lighthouse estimates 770 ms could be saved on the document itself.
   - This is the page where students pay, so it matters most for conversions.
5. **14 KB of polyfills for old browsers on every page** ("legacy JavaScript").
   - Next.js ships them for old browsers that students' phones don't need.
   - Setting a modern `browserslist` would drop them from every page.

Minor, not in the top 5:

- The logo link's accessible name ("Modulo home") doesn't include its visible text ("M % Modulo"). Lighthouse flags it on every page; it can trip up voice-control users.
- The Supabase browser client (71 KB) and zod (32 KB) load only on admin editor pages, so they don't affect students.

## How to re-measure

1. Run Lighthouse mobile 3× per page with the same preset (`lighthouse <url> --only-categories=performance,accessibility,best-practices,seo`) and take the median.
2. Measure JS per page from the client reference manifests in `.next/server/app/**`, gzip-sized.
3. Once Vercel Speed Insights is enabled, use its real-user LCP, CLS and INP from students' phones. They are better than lab numbers.
