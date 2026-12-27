# Modulo LMS

@AGENTS.md

## Project goal

A learning management system for a university tuition business in Sri Lanka.
Students are 1st and 2nd year university students. We start with UCSC and
later add private universities (SLIIT, NSBM, IIT). Students browse courses, pay,
get enrolled, then watch video lessons (Bunny Stream) and read PDF notes. Admins
create courses and lessons and post announcements.

Most students use phones on mobile data. Design mobile-first and keep pages light.

The brand is **Modulo** ("University modules, simplified."). Name, tagline, tutor name,
WhatsApp number (`NEXT_PUBLIC_WHATSAPP_NUMBER`) and contact email live in
`src/config/brand.ts`: never hard-code brand text elsewhere.

## Tech stack

- **Next.js 16** (App Router, TypeScript, `src/` dir, Turbopack). Next 16 has
  breaking changes: `middleware.ts` is now `src/proxy.ts`, and `cookies()`,
  `headers()` and `params` are async. Check `node_modules/next/dist/docs/` first.
- **React 19**
- **Tailwind CSS v4** (config is in `src/app/globals.css`, there is no `tailwind.config`)
- **shadcn/ui** (style `base-nova`, built on Base UI, not Radix). Add components with
  `npx shadcn@latest add <name>`. Base UI uses a `render` prop, not `asChild`.
- **Supabase** (Postgres, Auth, Storage, RLS) via `@supabase/supabase-js` + `@supabase/ssr`
- **Bunny Stream** for video (signed/token-authenticated playback)
- **ESLint** (next config + prettier) and **Prettier** (with Tailwind class sorting)

## Commands

```bash
npm run dev          # dev server on http://localhost:3000
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run format       # Prettier write
npm run build        # production build
```

Run `lint`, `typecheck` and `build` before committing.

## Folder structure

```
src/
  app/                    # routes (App Router). Server components by default.
    layout.tsx            # root layout: header + footer
    page.tsx              # home
    courses/              # public course pages
    login/                # auth
  components/
    ui/                   # shadcn/ui primitives (generated; edit sparingly)
    layout/               # header, footer, mobile nav, logo
  lib/
    site.ts               # site URL + nav (brand text comes from src/config/brand.ts)
    env.ts                # typed access to public env vars
    utils.ts              # cn() helper
    supabase/
      client.ts           # browser client ("use client" components only)
      server.ts           # server client (RSC, server actions, route handlers)
      admin.ts            # service-role client: SERVER ONLY, bypasses RLS
      proxy.ts            # session refresh used by src/proxy.ts
  proxy.ts                # Next 16 proxy (formerly middleware)
  types/
    database.ts           # Supabase types (regenerate after schema changes)
    index.ts              # Tables<>, Enums<>, Course, Lesson, ... helpers
supabase/
  migrations/             # SQL migrations (timestamped, append-only)
```

## Database access model

Defined in `supabase/migrations/20261221000000_initial_schema.sql`.

- **Roles:** `profiles.role` is `student` (default) or `admin`. A trigger creates the
  profile on signup. To make the first admin, run this in the SQL editor:
  `update profiles set role = 'admin' where id = '<user uuid>';`
- **Helpers:** `is_admin()`, `is_enrolled(course_id)` (active and not expired).
- **Lessons are secret by default.** The `lessons` table only returns rows to admins,
  students actively enrolled in the course, and `is_free_preview` lessons. For
  public course pages, use `rpc('get_course_outline', { p_course_id })`, which
  returns titles/types/order and no `bunny_video_id`, `file_path` or `live_url`.
- **Payments:** students insert their own payments. `payments_guard` forces
  `status = 'pending'`, `amount_lkr = course price`, `method = 'bank_transfer'` and the
  reference code; while pending, students may change only the slip and deposit details.
  Approving/rejecting goes through `approve_payment()` / `reject_payment()` (see Payments).
- **Enrollments:** read-only for students. Admins or trusted server code write them.
- **Guard triggers** skip the service role and the SQL editor, so server code using
  `createAdminClient()` can do anything. Check authorization before using it.
- **Storage (private buckets):**
  - `payment-slips/<user_id>/<file>`: students upload/read their own folder, admins everything.
  - `lesson-files/<course_id>/<file>`: readable when the path equals a `lessons.file_path`
    the user can access. Serve it with short-lived signed URLs.
- After any schema change, add a new migration and update `src/types/database.ts`
  (`npx supabase gen types typescript --linked > src/types/database.ts`).

## Auth

- Supabase Auth: email + password, and Google OAuth (PKCE). Server actions are in
  `src/lib/auth/actions.ts`; validation (zod) in `src/lib/auth/validation.ts`.
- Pages: `/login`, `/signup`, `/forgot-password`, `/reset-password`,
  `/complete-profile` (Google users must add phone + university before `/dashboard`).
- Email links land on `/auth/callback` (`?code=`, PKCE) or `/auth/confirm`
  (`?token_hash=&type=`, which also works when the link is opened in another browser).
- **Protection has two layers.** `src/proxy.ts` redirects signed-out users away from
  `/dashboard/*`, `/admin/*` and `/complete-profile`, and non-admins away from
  `/admin/*`. Layouts then check again with `requireUser()` / `requireAdmin()`
  from `src/lib/auth/session.ts`. Every server action that mutates data must call
  these itself, because the proxy alone is not enough.
- Use `getAuthUser()` / `getProfile()` (cached per request) to read the current
  user in server components. With Cache Components, anything reading cookies
  must render inside `<Suspense>`.
- Redirect targets from `?next=` go through `safeNext()` (stops open redirects).
  Errors are passed as fixed codes (`?error=link_invalid`), never raw text.
- Phone numbers are stored normalized as `+947XXXXXXXX`.
- **Degree programme is required** (sign-up, `/complete-profile`, profile edit), stored as text in
  `profiles.degree_programme` (migration `20261226000000_degree_programme.sql`). The list per
  university is `DEGREE_PROGRAMMES` in `src/lib/auth/constants.ts` (edit freely); "Other" lets the
  student type it. Form: `components/auth/university-programme-fields.tsx`; rules in
  `validation.ts`. `isProfileComplete()` needs it, so older accounts are asked once.

## Public pages and caching

- `/` (hero, featured, how it works, FAQ, WhatsApp), `/courses` (filters in the URL:
  `?university=&year=&semester=`), `/courses/[slug]` (prebuilt via
  `generateStaticParams`), `/courses/[slug]/preview/[lessonId]` (free previews),
  `/courses/[slug]/enroll` (requires login, payments come in step 6).
- Catalogue reads live in `src/lib/courses/queries.ts`: `"use cache"` +
  `cacheTag("courses")` + `cacheLife("hours")`, using `createPublicClient()`
  (`src/lib/supabase/public.ts`: no cookies, always anonymous, so RLS applies).
  **After any admin change to courses/sections/lessons, call `updateTag("courses")`.**
- Public lesson titles come only from `get_course_outline()`. Free previews read the
  lesson as anon (RLS returns only `is_free_preview` rows), then sign media URLs:
  Bunny embed token (`src/lib/bunny.ts`) or a Storage signed URL. Signed URLs must be
  created at request time (after `await io()`), never inside `"use cache"`.
- The cookie-based server client calls `await io()`, so anything auth-related is
  request-time and must render inside `<Suspense>`.
- Sign-in state changes (login, sign-up with session, logout) do a **full page load**
  (`window.location.replace`), not a client navigation, so routes cached by the
  client router for the previous auth state are never reused.
- SEO: per-page `metadata`/`generateMetadata` with canonical URLs, JSON-LD
  (`src/components/seo/json-ld.tsx`), `sitemap.ts`, `robots.ts`. Set
  `NEXT_PUBLIC_SITE_URL` to the real domain in production.
- Contact details (WhatsApp number, email) live in `src/config/brand.ts`.
- Sample data: `supabase/seed.sql` (3 courses). Safe to re-run; see the header for how
  to remove it.
- **Catalogue fields** (migration `20261227000000_course_catalogue_fields.sql`): `code` (e.g. SCS1301,
  unique per university), `credits`, `symbol` + `tint` (card artwork, `#RRGGBB`; `courseArt()` in
  `lib/courses/subject.ts` falls back to initials on a neutral tint), `is_featured` (home "Featured
  courses"; falls back to the newest published until a featured course is published). `/courses`
  search matches title, code ("SCS1302" or "scs 1302"), short code and description. Admin list:
  inline price edit (`setCoursePrice`) and publish toggle.
- Module seeds: `supabase/seed/ucsc_y1s1.sql` and `ucsc_y1s2.sql` (UCSC Y1S1 / Y1S2 drafts, upsert on `(university, code)`;
  re-running never overwrites price, publish status, description or slug). New courses use the
  module code as `short_code` too.

## Site settings and leads

Migration `20261228000000_site_settings_and_leads.sql`.

- `site_settings` (key → JSON; public read, admin write). Keys: `announcement_bar` (text, link, end
  date; bar above the header on every page, dismissible), `home_sample` (free-preview video lesson +
  3 points), `bundle_discount_percent`, `approval_hours`, `lead_magnet` (title, description, PDF link,
  WhatsApp channel). Schemas/defaults in `src/lib/settings/schema.ts` (invalid or missing values fall
  back to defaults); cached read `getSiteSettings()` (tag `settings`); admin form `/admin/settings`
  (`saveSiteSettings`, calls `updateTag("settings")`). Sections with nothing set hide themselves.
- `leads` (free resource form): no insert policy; `submitLead` (server action, zod, honeypot, rate
  limits 5/hour per IP and 3/day per phone) inserts with the service role. Admin read/delete only.
  `/admin/leads` lists them; `/admin/leads/export` downloads a CSV (formula-safe cells).
- `get_upcoming_live_classes(p_limit)`: security definer, returns only title/time/course of future
  live lessons on published courses (never `live_url`).
- Semester bundle checkout is not built yet: plan in `docs/plans/bundles.md`.

## Admin panel

- `/admin` (dashboard counts), `/admin/courses` (list, publish/unpublish, delete),
  `/admin/courses/new`, `/admin/courses/[courseId]` (course form + curriculum editor),
  `/admin/courses/[courseId]/lessons/new?section=` and `.../lessons/[lessonId]`.
- Server actions: `src/lib/admin/actions.ts`. **Every action starts with
  `requireAdmin()`** and validates with zod (`src/lib/admin/validation.ts`). Reads:
  `src/lib/admin/queries.ts`. Every mutation calls `updateTag("courses")`.
- Ordering uses up/down buttons. They call `reorder_sections` / `reorder_lessons`
  (migration `20261222000000_admin_reorder.sql`), which check `is_admin()` and
  rewrite all positions in one statement.
- Lesson types: **video** = Bunny video ID (GUID); **pdf** = uploaded from the browser
  straight to `lesson-files/<course_id>/<file>.pdf` with a signed upload URL from
  `createLessonUpload` (the server checks the file exists before saving);
  **live** = https Zoom/Meet link + date/time entered in Sri Lanka time (+05:30).
  Live lessons are never free previews. Replacing or deleting a PDF lesson removes the file.
- A course with enrollments or payments cannot be deleted (unpublish it instead).
- React 19 resets a form after its action runs. Keep values that must survive a
  failed save in state (hidden inputs) or `key` the field by its default value.

## Payments (v1: bank deposit + slip upload)

All payment code lives in `src/lib/payments/` (constants, zod validation, bank
details, slip file check, queries, server actions). Pages only call into it.

- **Student:** `/enroll/[courseSlug]` (login + complete profile required; already
  enrolled → `/learn/[courseSlug]`). Step 1 shows the bank account from server-only
  env vars `BANK_NAME`, `BANK_BRANCH`, `BANK_ACCOUNT_NAME`, `BANK_ACCOUNT_NUMBER` (the
  page asks students to use WhatsApp until all four are set), the exact fee and the
  reference. Step 2 uploads the slip (JPG/PNG/PDF ≤ 5 MB; big photos are shrunk in
  the browser; the server checks the file's bytes). `?replace=1` re-uploads while pending.
- **Reference code** = course `short_code` + `profiles.student_number`, e.g. `DSA-10023`.
  Derived in the database on insert; the same for every attempt at that course.
- **Storage:** `payment-slips/<user_id>/<payment_id>/<timestamp>.<ext>`. Re-uploads add
  a file (students cannot delete), and the payment points at the latest.
- **One pending payment per student per course** (unique index): a re-upload updates
  it. Inserting a payment opens a pending enrollment (trigger).
- **Admin:** `/admin/payments` (filter by status, pending = oldest first) and
  `/admin/payments/[paymentId]` (slip via a 5-minute signed URL, expected vs entered
  amount, approve/reject). `approve_payment()` sets approved + `reviewed_by/at` and
  makes the enrollment active until now + 6 months. `reject_payment()` stores the
  reason; the enrollment stays pending and the student uploads a new slip.
- **Adding a gateway later:** create the payment with `method = 'payhere'` from server
  code (service role), then call `approve_payment()` from the verified webhook. Both
  review functions accept the service role. Nothing outside `src/lib/payments` changes.
- Server actions accept bodies up to 6 MB (`experimental.serverActions.bodySizeLimit`).

## Lesson player

- `/learn/[courseSlug]` sends the student to the first unfinished lesson (not enrolled →
  `/enroll/...`). `/learn/[courseSlug]/[lessonId]` is the player. Code: `src/lib/learn/`
  (queries, `setLessonComplete` action) and `src/components/learn/`.
- **Access (server, every request):** active, unexpired enrollment, admin, or a free-preview
  lesson of a published course. Otherwise redirect to `/courses/[slug]`. The lesson row
  (video id, file path, live link) is read with the viewer's client, so RLS enforces the same rule.
- **Video:** Bunny embed URL signed on the server (`src/lib/bunny.ts`, `BUNNY_TOKEN_KEY`,
  1 hour). A moving watermark (name + phone) sits over the iframe. The iframe is not allowed
  to go fullscreen itself; our button fullscreens the wrapper so the watermark stays.
  (iPhone native video fullscreen can't be fully prevented; the watermark is a deterrent.)
- **PDF:** 10-minute signed URL from `lesson-files` (storage RLS checks access again).
- **Live:** date/time + join link, only for enrolled students and admins.
- **Progress:** `lesson_progress` (one row = completed; migration
  `20261224000000_lesson_progress.sql`). Students insert only for courses they are actively
  enrolled in, and read/delete only their own rows; `completed_at` is set by the database.
  Progress % = completed / all lessons in the course (shown in the player and dashboard).

## Student area and announcements

- `/dashboard`: continue learning, payments that need attention, my courses, courses whose
  access ended (Renew → `/enroll/...`), and the latest announcements (sticky 20rem column on
  desktop, collapsed below the courses on phones). Admins see **all** courses there (drafts too).
  Courses are grouped university → year · semester (`lib/dashboard/courses.ts`: order by code, ENH
  modules last under "Other subjects", "7 courses · 15 credits"), filtered in the browser
  (`components/dashboard/dashboard-courses.tsx`: term pills, university (UCSC default), search by
  code/title, admin status). Groups are accordions; open/closed is kept in localStorage
  (`modulo:dashboard-groups`), and the student's current semester opens by default.
  Admins get aligned table rows (`admin-course-rows.tsx`, stacked below `xl`), courses without a
  module code in an "Other / legacy" group, and "Publish all ready" per group (`publishReadyCourses`:
  re-checks code, price > 0 and ≥ 1 lesson on the server). Students get equal-height cards
  (`student-course-card.tsx`). The dashboard is `max-w-7xl` so the table fits beside the 20rem
  announcements column. `/dashboard/profile`: edit name, phone, university
  (`updateProfile` in `src/lib/auth/actions.ts`; email and student number are read-only).
- Announcements: `src/lib/announcements/` (zod validation, queries, admin actions).
  Admins post/edit/delete at `/admin/announcements`, for everyone (`course_id` null) or one
  course. RLS shows course announcements only to actively enrolled students.
- Messages are plain text: rendered as React text with `whitespace-pre-line`, and only
  `http(s)://` links become `<a>` (never `dangerouslySetInnerHTML`).
- The public course page stays static; `EnrolledPanel` (inside `<Suspense>`) adds
  "Continue learning" and the course announcements for enrolled students at request time.

## Security (step 9)

Migration `20261225000000_security_hardening.sql`. Live checks: anon and signed-in but
not enrolled users get no paid lesson rows, cannot sign/download paid PDFs, and see no
other users' payments, enrollments, progress, sessions or profiles.

- **Device limit (max 2 sessions per student, admins unlimited).** `user_sessions` tracks
  each Supabase session (`session_id` claim). `src/lib/supabase/proxy.ts` calls
  `register_session()` on every signed-in request: the first call after sign-in records
  the session and revokes the oldest beyond 2 (deleted from `auth.sessions`, so its refresh
  token dies). A revoked browser is signed out locally and sent to
  `/login?error=session_ended`. `is_enrolled()` also requires an active, registered
  session, so a revoked token can't read paid content through the API either.
  If the RPC fails the proxy lets the request through (the database still protects content).
- **Rate limits** (`src/lib/rate-limit.ts`, `check_rate_limit()` in Postgres, service role
  only, fixed window; fails open): login 10 / 15 min per email and 30 / 15 min per IP
  (every attempt counts), sign-up 10 / hour per IP, password reset 3 / hour per email and
  10 / hour per IP, slip upload 5 / hour per student. Emails are stored hashed. The
  `payment-slips` storage policy also caps uploads at 10 per student per 24 hours, so the
  Storage API can't be used to bypass the app.
- Live lessons can never be free previews (check constraint). Global announcements are
  for signed-in users only. Profile name/phone have format checks, and students cannot
  blank out the name or phone used by the video watermark.
- Security headers in `next.config.ts`: no framing (`X-Frame-Options`, CSP
  `frame-ancestors 'none'`), `nosniff`, referrer policy, permissions policy, HSTS.
- **Configure outside the code** (Supabase dashboard): Auth rate limits, CAPTCHA
  (Turnstile/hCaptcha) on sign-up/sign-in, leaked-password protection, minimum password
  length 8. Direct calls to Supabase Auth with the public anon key skip our app limits.
  Bunny: enable token authentication and allowed referrers, and block direct file access.

## Monitoring (analytics, speed, errors)

- **Vercel Web Analytics + Speed Insights**: `<Analytics />` and `<SpeedInsights />` in the root
  layout (inside `<Suspense>`: they read search params). Enable both in the Vercel dashboard.
- **Custom events** (`src/lib/monitoring/events.ts` lists them and their properties). Never put
  personal data in events (no names, emails, phones, user ids): course slug, lesson type and
  university only. Server events: `trackServerEvent()` from `src/lib/monitoring/server.ts`
  (server actions only; sent in `after()`, never blocks or throws). Page events:
  `<TrackEvent name=… props=… />` (`components/analytics/track-event.tsx`).
  signup_completed, slip_submitted, slip_approved, lesson_completed are server events;
  course_viewed, enroll_started, lesson_started are page events.
- **Sentry**: `sentry.server.config.ts`, `sentry.edge.config.ts`, `src/instrumentation.ts`
  (`onRequestError` reports unhandled server errors). The browser SDK is **lazy-loaded** when the
  page is idle (`src/instrumentation-client.ts` → `lib/monitoring/sentry-client.ts`, named imports
  only) so it isn't in every page's first-load JS; errors before it loads are buffered. Error
  boundaries use `captureClientError()`. Handled errors in server actions go through
  `reportError(area, action, error)`. Everything passes `lib/monitoring/scrub.ts` (drops user,
  cookies, headers, bodies; masks emails, phones, long digit runs; filters sensitive keys).
  No Session Replay, no browser tracing (Speed Insights covers page speed); server traces 10%.
- Env: `SENTRY_DSN` (also inlined for the browser at build time), `SENTRY_ORG`,
  `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` (source maps). Baseline numbers:
  `docs/optimisation/baseline.md`.

## Design system (Modulo)

- Tokens in `src/app/globals.css` (navy + gold): `primary` #1E3A8A (`primary-hover`, `primary-soft`),
  `gold` #F5B524 (`gold-soft`, text on it `gold-foreground`), `ink` #0B1533, `on-dark` (light text on
  ink), `muted-foreground`, `border`, `background` #F5F7FB, `surface`, `success`/`warning`/`danger`
  (+ `-soft`). Gold is for highlights, badges (`Badge variant="gold"`) and small icons only: never
  main buttons, never text on white. Success stays #157A39 (#16803C fails 4.5:1 on `success-soft`). Radius: `rounded-lg` 10px (inputs, buttons), `rounded-card` 16px,
  `rounded-band` 24px. Shadows: `shadow-card`, `shadow-lift`; `card-lift` = hover lift.
  Type: `text-display` (h1), `text-title` (h2), `text-lead`. Headings use Space Grotesk
  (`font-heading`), body Inter. All motion is off under `prefers-reduced-motion`.
- Shared UI: `components/ui/` (Button variants primary/secondary/ghost/white, min 44px;
  Badge, Card, Skeleton, StatusPill, SectionHeading, EmptyState, NativeSelect),
  `components/brand/logo.tsx` (full / mark / white), `components/courses/course-card.tsx`.
- Course artwork: `src/lib/courses/subject.ts` maps slug/title to a symbol + tint (no subject column).
- Home page (`app/page.tsx`, top to bottom): centred photo hero (`data-header-overlay`: the sticky header is
  transparent with white text until scrolled 40px, via the CSS-only `on-hero:` variant in globals.css;
  Ken Burns zoom; radial navy overlay; module search `components/home/module-search.tsx`: combobox over
  published courses, submits to `/courses?q=&university=`, matcher shared with /courses in
  `lib/courses/search.ts`; "Popular" chips = first 4 featured courses; glass floating cards xl+ only), trust strip,
  free sample lesson (`sample-lesson.tsx`), campus strip (`components/home/campus-strip.tsx`, data in
  `src/data/campuses.ts`), course marquee, study path (`study-path.tsx`, published courses per term),
  featured, how it works, inside a lesson (`lesson-mock.tsx`), upcoming live classes (`live-classes.tsx`),
  Why Modulo (photo + `glass` cards), exam countdown (`EXAM_DATE` in brand.ts; null hides it), tutor,
  pricing (`pricing.tsx`), how payment works (`payment-steps.tsx`), FAQ, free resource (`lead-magnet.tsx`),
  CTA band, and a phone-only sticky CTA bar (`mobile-cta-bar.tsx`; hides the WhatsApp button while shown). Content width
  `max-w-page` (1200px), sections `py-16 lg:py-24`. Button variants `gold` and `outline-white` are for
  dark backgrounds only.
- **Photos**: `src/data/photoCredits.ts` holds every photo (path, size, blur placeholder, author, licence,
  source) and drives `/credits` (old `/photo-credits` redirects). Wikimedia Commons only (CC0/PD/CC BY/
  CC BY-SA), never logos, Google Images, university sites or social media. Exceptions supplied by the site owner
  (hero graduates photo, UCSC/Moratuwa/IIT cards) have null credit fields until their source is known. Files: `public/images/bg/`
  (hero 2400w, others 1600w) and `public/images/campuses/<slug>.webp` (960×1200). A slot or campus with no
  photo shows a navy gradient + line drawing (`PhotoBackground`, `BuildingArt`). The hero uses
  `HeroBackground` (`<picture>` art direction via `getImageProps`: `mobile` portrait crop under 768px,
  overlays tuned for ≥ 4.5:1 text contrast; runner-up photos are listed in a comment). When replacing a
  photo, give the file a **new name**: the image optimiser (and Vercel) cache by URL. Only the hero uses
  `preload` (Next 16 replaced `priority`); everything else lazy-loads.
  Animations use `motion-safe:` and stop under reduced motion.
- Icons and the Open Graph image are generated from the mark (`app/icon.tsx`,
  `app/apple-icon.tsx`, `app/opengraph-image.tsx`, font in `assets/fonts/`).
- **UI polish rules (Dec 2026).** Spacing only from 1, 2, 4, 6, 8, 12, 16, 24. Five type levels: `text-display`
  (56/36), `text-title` (36/28), `text-h3` (22px), body `text-base`/`text-lg`, small `text-sm`; muted text
  `muted-foreground`. `cn()` (`lib/utils.ts`, `createCn`) knows these sizes, so `cn("text-title text-white")` is safe now.
  Gold only for badges, highlights, the hero underline, eyebrow pills (`eyebrowClass()` in `section-heading.tsx`) and at
  most one CTA per screen (hero Search, final CTA band). Feature-list icons: `size-5` lucide in a `size-10` soft circle
  (lucide stroke is 1.75 globally). **Focus:** one unlayered `:focus-visible` rule in globals.css (2px gold outline,
  2px offset, navy inner edge in light mode); opt out with `data-focus="none"`, whole-card links use `.focus-card` +
  `data-card-link`. Buttons press to 0.98 and show a not-allowed cursor when disabled.
- **Dark mode:** next-themes (`components/theme/`, class `.dark` on `<html>`, storage key `modulo:theme`); toggle in the
  header (`ThemeMenu`) and the mobile drawer (`ThemeToggle`). Dark tokens in the `.dark` block of globals.css. Use
  `text-foreground` (not `text-ink`) for body text; `text-ink` only on gold. `bg-navy`/`text-navy` stay navy in both
  themes (CTA band, auth panel, announcement bar). Small text on `bg-primary` uses `text-primary-foreground`.
- **Course covers:** `components/courses/course-cover.tsx` (`CourseCover`, `CoverBackdrop`): SVG pattern per subject
  (symbol map, then title keywords, else dots) in the course tint; used on course cards, the course page hero and
  dashboard cards.
- **Header:** active link has a gold underline (`nav-links.tsx`, client, inside Suspense); "Courses" is a mega-menu on
  desktop (`courses-menu.tsx`, columns per year · semester from `lib/courses/menu.ts`) and an accordion in the drawer.
- **Home bands:** sections carry `data-band="a" | "b" | "dark"` and globals.css alternates white/grey by position
  (`:nth-child(odd of …)`), so sections that hide themselves never break the rhythm. No borders between bands.
- **Toasts:** sonner (`components/theme/toaster.tsx`); `ToastOnMount` for toasts after a redirect (`?submitted=1`).
- Phones: /courses filters open in a bottom sheet with Apply; featured courses are a scroll-snap carousel with dots
  (`featured-carousel.tsx`); main CTAs are `w-full sm:w-auto`.
- Never show fake social proof (testimonials, ratings, student counts).
- Status pages: `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx` (error files get
  `{ error, retry }` in this Next version, not `reset`), shared `components/feedback/status-page.tsx`.
  Loading shells live in `components/feedback/page-skeletons.tsx` and are used by `loading.tsx`
  files and page `<Suspense>` fallbacks. Keep static parts (titles, cards) outside `<Suspense>`
  so only request-time pieces swap in (no layout shift).
- Accessibility bar: axe WCAG 2.1 AA clean, text contrast ≥ 4.5:1 (check new token pairs),
  tap targets ≥ 44px on phones (`icon-sm` buttons are 44px below `sm`), no horizontal scroll at 390px.

## Coding rules

1. **TypeScript strict.** No `any`; use `unknown` and narrow it. Use the generated
   `Database` types for every Supabase query.
2. **Server components by default.** Add `"use client"` only for interactivity
   (state, effects, event handlers), and keep client components small and at the leaves.
   Fetch data on the server.
3. **Never expose the service role key to the client.** It lives only in
   `SUPABASE_SERVICE_ROLE_KEY` (no `NEXT_PUBLIC_` prefix) and is used only through
   `src/lib/supabase/admin.ts`, which imports `server-only`. Bunny keys
   (`BUNNY_API_KEY`, `BUNNY_TOKEN_KEY`) are also server-only.
4. **Always check enrollment on the server before serving paid content.** Before
   returning a lesson, signed video URL or PDF link, verify on the server that
   the user is signed in and has an active enrollment for that course. Never
   rely on hiding a button in the UI. Video URLs must be short-lived signed URLs,
   and PDFs come from private storage through signed URLs.
5. **RLS on every table.** Enable Row Level Security on every table in the
   migration that creates it. The anon/user client must never be able to read
   paid content or other users' data.
6. **Auth identity:** on the server, use `supabase.auth.getUser()` or `getClaims()`,
   never `getSession()`, to trust who the user is.
7. **Mutations** go through Server Actions or Route Handlers. Validate the input
   and check authorization (role/enrollment) in each one.
8. **Migrations** are SQL files in `supabase/migrations/`. Never edit an applied
   migration; add a new one.
9. **Mobile-first UI.** Write base styles for small screens, then add `sm:`/`md:`.
   Tap targets should be at least 44px. Keep it simple and clean.
10. **Secrets** go in `.env.local` (git-ignored). Document every new variable in `.env.example`.

## Roadmap

1. **Setup**: Next.js, Tailwind, shadcn/ui, Supabase clients, lint/format, layout ✅
2. **Database**: schema (profiles, courses, sections, lessons, enrollments,
   payments, announcements), RLS policies, storage buckets, types ✅
3. **Auth**: sign up / login (email + Google), forgot password, roles, protected routes ✅
4. **Public course pages**: home, course list with filters, course detail, free previews, SEO ✅
5. **Admin course editor**: create/edit courses, sections and lessons, upload PDFs, attach Bunny videos ✅
6. **Payments + enrollment**: bank deposit + slip upload, admin review, enrollment records ✅
7. **Video/PDF lesson player**: Bunny signed playback, signed PDF URLs, enrollment-gated ✅
8. **Student dashboard + announcements**: my courses, progress, profile, course announcements ✅
9. **Security review**: RLS audit, server-side checks, secret handling, device limit, rate limiting ✅
10. **Polish + deploy**: SEO, performance, error states, Vercel deploy, domain
