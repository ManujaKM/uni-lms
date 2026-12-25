"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";

import { courseMatches } from "@/lib/courses/search";

export type SearchCourse = {
  slug: string;
  code: string | null;
  title: string;
  university: string;
  symbol: string;
  tint: string;
};

const MAX_RESULTS = 6;
/** The university select is shown from this width (md). */
const WIDE_MEDIA = "(min-width: 768px)";

/**
 * Home hero search: a pill with the query, a university select (md and up) and
 * a Search button. Typing lists matching published courses (combobox pattern:
 * arrow keys, Enter opens the highlighted course, Escape closes). Submitting
 * goes to /courses?q=&university=. It is a plain GET form, so it also works
 * before JavaScript loads.
 */
export function ModuleSearch({
  courses,
  universities,
}: {
  courses: SearchCourse[];
  universities: readonly string[];
}) {
  const router = useRouter();
  const id = useId();
  const inputId = `${id}-q`;
  const listId = `${id}-list`;
  const [q, setQ] = useState("");
  const [university, setUniversity] = useState("UCSC");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WIDE_MEDIA);
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // On phones the select is hidden, so every university is searched.
  const scope = wide ? university : "";
  const results = useMemo(() => {
    const query = q.trim();
    if (!query) return [];
    return courses
      .filter(
        (c) => (!scope || c.university === scope) && courseMatches(c, query),
      )
      .slice(0, MAX_RESULTS);
  }, [courses, q, scope]);

  const showList = open && q.trim().length > 0;

  function submit() {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (scope) params.set("university", scope);
    const qs = params.toString();
    setOpen(false);
    router.push(qs ? `/courses?${qs}` : "/courses");
  }

  function openCourse(course: SearchCourse) {
    setOpen(false);
    router.push(`/courses/${course.slug}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (results.length ? (i + 1) % results.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActive((i) =>
        results.length ? (i <= 0 ? results.length - 1 : i - 1) : -1,
      );
    } else if (e.key === "Escape") {
      if (showList) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      }
    } else if (e.key === "Enter" && showList && results[active]) {
      e.preventDefault();
      openCourse(results[active]);
    }
  }

  const status = !q.trim()
    ? ""
    : results.length
      ? `${results.length} module${results.length === 1 ? "" : "s"} found`
      : "No modules found. Try a module code or another university.";

  return (
    <form
      action="/courses"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="relative w-full text-left"
    >
      <div className="flex h-16 items-center rounded-full bg-surface pr-2 pl-5 shadow-[0_24px_60px_-16px_rgb(0_0_0/0.55)] ring-gold/60 focus-within:ring-4">
        <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <label htmlFor={inputId} className="sr-only">
          Search modules by code or name
        </label>
        <input
          id={inputId}
          name="q"
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && results[active] ? `${listId}-${active}` : undefined
          }
          autoComplete="off"
          enterKeyHint="search"
          maxLength={60}
          placeholder={
            wide
              ? "Search your module — e.g. SCS1301 or Discrete Maths"
              : "Search module, e.g. SCS1301"
          }
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-base text-ink outline-none placeholder:text-ellipsis placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        <label htmlFor={`${id}-uni`} className="sr-only">
          University
        </label>
        <select
          id={`${id}-uni`}
          name="university"
          value={university}
          onChange={(e) => setUniversity(e.target.value)}
          className="mr-2 hidden h-10 max-w-44 cursor-pointer truncate border-l bg-transparent pr-1 pl-4 text-sm font-medium text-ink outline-none focus-visible:underline md:block"
        >
          {universities.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-gold px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-[#F7C24A] focus-visible:ring-3 focus-visible:ring-ink/40 focus-visible:outline-none sm:px-7"
        >
          <Search aria-hidden className="size-4 sm:hidden" />
          <span className="sr-only sm:not-sr-only">Search</span>
        </button>
      </div>

      <ul
        id={listId}
        role="listbox"
        aria-label="Matching modules"
        hidden={!showList || results.length === 0}
        className="absolute inset-x-0 top-full z-30 mt-2 max-h-[min(22rem,60vh)] overflow-auto rounded-card border bg-surface p-1.5 shadow-lift"
      >
        {results.map((c, i) => (
          <li
            key={c.slug}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            // Keep focus in the input so blur doesn't close the list first.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => openCourse(c)}
            onMouseMove={() => setActive(i)}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 aria-selected:bg-primary-soft"
          >
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-lg font-heading text-[13px] font-bold text-ink"
              style={{ backgroundColor: c.tint }}
            >
              {c.symbol}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[15px] font-semibold text-ink">
                {c.title}
              </span>
              <span className="truncate text-[13px] text-muted-foreground">
                {[c.code, c.university].filter(Boolean).join(" · ")}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {showList && results.length === 0 && (
        <p className="absolute inset-x-0 top-full z-30 mt-2 rounded-card border bg-surface px-4 py-3 text-[15px] text-muted-foreground shadow-lift">
          No {scope ? `${scope} ` : ""}modules match “{q.trim()}”. Try a module
          code{scope ? " or another university" : ""}.
        </p>
      )}
      <p aria-live="polite" className="sr-only">
        {open ? status : ""}
      </p>
    </form>
  );
}
