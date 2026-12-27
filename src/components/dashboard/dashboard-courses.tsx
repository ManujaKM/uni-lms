"use client";

import { ChevronDownIcon, SearchIcon, XIcon } from "lucide-react";
import { useId, useMemo, useState, useSyncExternalStore } from "react";

import { AdminCourseRows } from "@/components/dashboard/admin-course-rows";
import { PublishReadyButton } from "@/components/dashboard/publish-ready-button";
import { StudentCourseCards } from "@/components/dashboard/student-course-card";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  compareUniversities,
  groupCourses,
  groupSummary,
  isLegacy,
  isReadyToPublish,
  LEGACY_KEY,
  matchesSearch,
  termKey,
  termLabel,
  termShortLabel,
  type DashboardItem,
  type TermGroup,
} from "@/lib/dashboard/courses";
import { cn } from "@/lib/utils";

type Mode = "admin" | "student";
type StatusFilter = "all" | "published" | "draft";

const ALL = "all";

/* -------------------------------------------------------------------------- */
/* Open/closed groups, remembered in localStorage                             */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY = "modulo:dashboard-groups";
const CHANGE_EVENT = "modulo:dashboard-groups-change";
/** Used when localStorage is unavailable (private mode, blocked storage). */
let memoryState = "{}";

function readGroups() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memoryState;
  } catch {
    return memoryState;
  }
}

function subscribeGroups(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function writeGroups(state: Record<string, boolean>) {
  memoryState = JSON.stringify(state);
  try {
    window.localStorage.setItem(STORAGE_KEY, memoryState);
  } catch {
    // Storage full or blocked: memoryState keeps it for this page view.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function parseGroups(raw: string): Record<string, boolean> {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(
      Object.entries(value).filter(
        (e): e is [string, boolean] => typeof e[1] === "boolean",
      ),
    );
  } catch {
    return {};
  }
}

/* -------------------------------------------------------------------------- */
/* Layout: filter bar row, then groups + announcements                        */
/* -------------------------------------------------------------------------- */

export function DashboardCourses({
  mode,
  items,
  currentGroup,
  aside,
  after,
}: {
  mode: Mode;
  items: DashboardItem[];
  /** Group opened by default (the student's current semester). */
  currentGroup: string | null;
  /** Right column (announcements); its top lines up with the first group. */
  aside: React.ReactNode;
  /** Shown under the groups (e.g. courses whose access ended). */
  after?: React.ReactNode;
}) {
  const admin = mode === "admin";
  const universities = useMemo(
    () =>
      [...new Set(items.map((i) => i.university))].toSorted(
        compareUniversities,
      ),
    [items],
  );
  const [university, setUniversity] = useState(() =>
    universities.includes("UCSC") ? "UCSC" : (universities[0] ?? ALL),
  );
  const [term, setTerm] = useState(ALL);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const inUniversity = useMemo(
    () =>
      university === ALL
        ? items
        : items.filter((i) => i.university === university),
    [items, university],
  );
  // Pills only for real semesters (admins see legacy courses in their own group).
  const terms = useMemo(
    () =>
      [
        ...new Map(
          inUniversity
            .filter((i) => !(admin && isLegacy(i)))
            .map((i) => [
              termKey(i.year, i.semester),
              { year: i.year, semester: i.semester },
            ]),
        ).values(),
      ].toSorted((a, b) => a.year - b.year || a.semester - b.semester),
    [inUniversity, admin],
  );
  // A term picked for another university may not exist here.
  const activeTerm = terms.some((t) => termKey(t.year, t.semester) === term)
    ? term
    : ALL;
  const q = query.trim();

  const visible = inUniversity.filter(
    (i) =>
      (activeTerm === ALL ||
        (termKey(i.year, i.semester) === activeTerm &&
          !(admin && isLegacy(i)))) &&
      (!admin ||
        status === "all" ||
        (status === "published") === i.isPublished) &&
      (!q || matchesSearch(i, q)),
  );
  const { universities: groups, legacy } = groupCourses(visible, {
    separateLegacy: admin,
  });
  const allGroups = [
    ...groups.flatMap((u) => u.terms),
    ...(legacy ? [legacy] : []),
  ];
  const narrowed = activeTerm !== ALL || q !== "";

  // Saved open/closed state. While a term or search narrows the list, every
  // matching group starts open; toggles then only last until filters change.
  const saved = parseGroups(
    useSyncExternalStore(subscribeGroups, readGroups, () => "{}"),
  );
  const filterSignature = `${university}|${activeTerm}|${q}|${status}`;
  const [temp, setTemp] = useState<{
    signature: string;
    open: Record<string, boolean>;
  }>({ signature: filterSignature, open: {} });
  const tempOpen = temp.signature === filterSignature ? temp.open : {};

  const defaultOpenKey = allGroups.some((t) => t.key === currentGroup)
    ? currentGroup
    : allGroups[0]?.key;

  const storageKey = (key: string) => `${mode}:${key}`;
  function isOpen(key: string) {
    if (narrowed) return tempOpen[key] ?? true;
    return saved[storageKey(key)] ?? key === defaultOpenKey;
  }
  function toggle(key: string) {
    const next = !isOpen(key);
    if (narrowed) {
      setTemp({
        signature: filterSignature,
        open: { ...tempOpen, [key]: next },
      });
    } else {
      writeGroups({ ...saved, [storageKey(key)]: next });
    }
  }

  function clearFilters() {
    setTerm(ALL);
    setQuery("");
    setStatus("all");
  }

  const ids = useId();
  const showUniversityLabels = groups.length > 1;

  return (
    <div className="grid gap-6">
      {/* Filter bar: its own row across the full content width. */}
      <div
        className="flex flex-wrap items-center justify-between gap-4"
        role="search"
        aria-label="Filter courses"
      >
        {terms.length > 1 ? (
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Year and semester"
          >
            <TermPill
              selected={activeTerm === ALL}
              onClick={() => setTerm(ALL)}
            >
              All
            </TermPill>
            {terms.map((t) => {
              const key = termKey(t.year, t.semester);
              return (
                <TermPill
                  key={key}
                  selected={activeTerm === key}
                  onClick={() => setTerm(key)}
                  label={termLabel(t.year, t.semester)}
                >
                  {termShortLabel(t.year, t.semester)}
                </TermPill>
              );
            })}
          </div>
        ) : (
          <span aria-hidden />
        )}
        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          <div className="relative w-full sm:w-60">
            <label htmlFor={`${ids}-q`} className="sr-only">
              Search by module code or name
            </label>
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={`${ids}-q`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code or name"
              maxLength={60}
              className="pl-12"
            />
          </div>
          <div className="min-w-0 flex-1 sm:w-40 sm:flex-none">
            <label htmlFor={`${ids}-uni`} className="sr-only">
              University
            </label>
            <NativeSelect
              id={`${ids}-uni`}
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
            >
              <option value={ALL}>All universities</option>
              {universities.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </NativeSelect>
          </div>
          {admin && (
            <div className="min-w-0 flex-1 sm:w-36 sm:flex-none">
              <label htmlFor={`${ids}-status`} className="sr-only">
                Status
              </label>
              <NativeSelect
                id={`${ids}-status`}
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusFilter)}
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </NativeSelect>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="grid min-w-0 content-start gap-6">
          <p className="sr-only" role="status">
            {visible.length} {visible.length === 1 ? "course" : "courses"} shown
          </p>
          {allGroups.length === 0 ? (
            <div className="grid justify-items-center gap-4 rounded-card border border-dashed bg-surface p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No courses match these filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                <XIcon aria-hidden /> Clear filters
              </button>
            </div>
          ) : (
            <>
              {groups.map((u) => (
                <section
                  key={u.university}
                  aria-labelledby={`${ids}-${u.university}`}
                  className="grid gap-4"
                >
                  <h3
                    id={`${ids}-${u.university}`}
                    className={cn(
                      "text-sm font-semibold tracking-wide text-muted-foreground uppercase",
                      // One university: the dropdown already names it.
                      !showUniversityLabels && "sr-only",
                    )}
                  >
                    {u.university}
                  </h3>
                  <div className="grid gap-6">
                    {u.terms.map((t) => (
                      <TermSection
                        key={t.key}
                        group={t}
                        mode={mode}
                        open={isOpen(t.key)}
                        onToggle={() => toggle(t.key)}
                        idBase={`${ids}-${t.key.replace(/[^a-z0-9]/gi, "")}`}
                      />
                    ))}
                  </div>
                </section>
              ))}
              {legacy && (
                <TermSection
                  group={legacy}
                  mode={mode}
                  open={isOpen(LEGACY_KEY)}
                  onToggle={() => toggle(LEGACY_KEY)}
                  idBase={`${ids}-legacy`}
                  note="Older courses without a module code. Students already enrolled keep access even when a course is unpublished."
                />
              )}
            </>
          )}
          {after}
        </div>
        {aside}
      </div>
    </div>
  );
}

function TermPill({
  selected,
  onClick,
  label,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  /** Full name, shown as a tooltip ("Year 1 · Semester 2"). */
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      title={label}
      className={cn(
        "inline-flex h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors duration-150 sm:h-9 sm:px-4",
        selected
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-surface text-foreground hover:border-primary/40 hover:bg-primary-soft hover:text-primary-hover",
      )}
    >
      {children}
    </button>
  );
}

/** One collapsible group card (WAI-ARIA accordion pattern). */
function TermSection({
  group,
  mode,
  open,
  onToggle,
  idBase,
  note,
}: {
  group: TermGroup;
  mode: Mode;
  open: boolean;
  onToggle: () => void;
  idBase: string;
  note?: string;
}) {
  const legacy = group.key === LEGACY_KEY;
  const all = [...group.core, ...group.other];
  const showPublish =
    mode === "admin" && !legacy && all.some((c) => !c.isPublished);
  return (
    <div
      className="rounded-card border bg-surface shadow-card"
      data-testid="term-group"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2 pr-4 pl-2 sm:pr-4">
        <h4 className="min-w-[14rem] flex-1">
          <button
            type="button"
            id={`${idBase}-btn`}
            aria-expanded={open}
            aria-controls={`${idBase}-panel`}
            onClick={onToggle}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-primary-soft/60 focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
          >
            <ChevronDownIcon
              aria-hidden
              className={cn(
                "size-5 shrink-0 text-muted-foreground transition-transform duration-150",
                !open && "-rotate-90",
              )}
            />
            <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-heading font-semibold text-foreground">
                {group.label}
              </span>
              <span
                className="text-sm text-muted-foreground"
                data-testid="group-summary"
              >
                {groupSummary(group, legacy ? "student" : mode)}
              </span>
            </span>
          </button>
        </h4>
        {showPublish && (
          <PublishReadyButton
            courseIds={all.filter(isReadyToPublish).map((c) => c.courseId)}
            groupLabel={group.label}
          />
        )}
      </div>
      <div
        id={`${idBase}-panel`}
        role="region"
        aria-labelledby={`${idBase}-btn`}
        hidden={!open}
        className="border-t"
      >
        {note && (
          <p className="px-4 pt-4 text-sm text-muted-foreground">{note}</p>
        )}
        {mode === "admin" ? (
          <AdminCourseRows core={group.core} other={group.other} />
        ) : (
          <div className="grid gap-4 p-4">
            <StudentCourseCards items={group.core} />
            {group.other.length > 0 && (
              <div className="grid gap-4">
                <h5 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                  Other subjects
                </h5>
                <StudentCourseCards items={group.other} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
