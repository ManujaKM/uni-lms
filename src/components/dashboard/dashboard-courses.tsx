"use client";

import {
  CalendarIcon,
  ChevronDownIcon,
  ClockIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { courseCodeLine, formatDate } from "@/lib/courses/format";
import { coursePlayerPath } from "@/lib/courses/paths";
import {
  compareUniversities,
  groupCourses,
  groupSummary,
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

/** Warn when access ends within two weeks. */
const EXPIRY_WARNING_DAYS = 14;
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
/* List                                                                       */
/* -------------------------------------------------------------------------- */

export function DashboardCourses({
  mode,
  items,
  currentGroup,
}: {
  mode: Mode;
  items: DashboardItem[];
  /** Group opened by default (the student's current semester). */
  currentGroup: string | null;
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
  const terms = useMemo(
    () =>
      [
        ...new Map(
          inUniversity.map((i) => [
            termKey(i.year, i.semester),
            { year: i.year, semester: i.semester },
          ]),
        ).values(),
      ].toSorted((a, b) => a.year - b.year || a.semester - b.semester),
    [inUniversity],
  );
  // A term picked for another university may not exist here.
  const activeTerm = terms.some((t) => termKey(t.year, t.semester) === term)
    ? term
    : ALL;
  const q = query.trim();

  const visible = inUniversity.filter(
    (i) =>
      (activeTerm === ALL || termKey(i.year, i.semester) === activeTerm) &&
      (!admin ||
        status === "all" ||
        (status === "published") === i.isPublished) &&
      (!q || matchesSearch(i, q)),
  );
  const groups = groupCourses(visible);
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

  const firstVisible = groups[0]?.terms[0]?.key;
  const defaultOpenKey = groups.some((u) =>
    u.terms.some((t) => t.key === currentGroup),
  )
    ? currentGroup
    : firstVisible;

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
  return (
    <div className="grid gap-4">
      <div
        className="flex flex-col gap-3 xl:flex-row xl:items-center"
        role="search"
        aria-label="Filter courses"
      >
        {terms.length > 1 && (
          <div
            className="flex shrink-0 flex-wrap gap-2"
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
        )}
        <div
          className={cn(
            "grid min-w-0 flex-1 gap-2 sm:grid-cols-[minmax(0,1fr)_10rem]",
            admin && "sm:grid-cols-[minmax(0,1fr)_10rem_9rem]",
          )}
        >
          <div className="relative">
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
              className="pl-10"
            />
          </div>
          <div className={cn(admin && "grid grid-cols-2 gap-2 sm:contents")}>
            <div>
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
              <div>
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
      </div>

      <p className="sr-only" role="status">
        {visible.length} {visible.length === 1 ? "course" : "courses"} shown
      </p>

      {groups.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-card border border-dashed bg-surface p-6 text-center">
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
        <div className="grid gap-5">
          {groups.map((u) => (
            <section
              key={u.university}
              aria-labelledby={`${ids}-${u.university}`}
              className="grid gap-2"
            >
              <h3
                id={`${ids}-${u.university}`}
                className={cn(
                  "text-xs font-semibold tracking-wide text-muted-foreground uppercase",
                  // One university: the dropdown already names it.
                  groups.length === 1 && "sr-only",
                )}
              >
                {u.university}
              </h3>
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
            </section>
          ))}
        </div>
      )}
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
        "inline-flex h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors duration-150 sm:h-9 sm:px-3.5",
        selected
          ? "border-primary bg-primary text-white"
          : "bg-surface text-ink hover:border-primary/40 hover:bg-primary-soft hover:text-primary-hover",
      )}
    >
      {children}
    </button>
  );
}

/** One collapsible "Year 1 · Semester 1" group (WAI-ARIA accordion pattern). */
function TermSection({
  group,
  mode,
  open,
  onToggle,
  idBase,
}: {
  group: TermGroup;
  mode: Mode;
  open: boolean;
  onToggle: () => void;
  idBase: string;
}) {
  return (
    <div className="rounded-card border bg-surface/60" data-testid="term-group">
      <h4>
        <button
          type="button"
          id={`${idBase}-btn`}
          aria-expanded={open}
          aria-controls={`${idBase}-panel`}
          onClick={onToggle}
          className="flex min-h-12 w-full items-center justify-between gap-3 rounded-card px-4 py-2.5 text-left hover:bg-primary-soft/50 focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:outline-none"
        >
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-heading font-semibold text-ink">
              {termLabel(group.year, group.semester)}
            </span>
            <span
              className="text-sm text-muted-foreground"
              data-testid="group-summary"
            >
              {groupSummary(group.count, group.credits)}
            </span>
          </span>
          <ChevronDownIcon
            aria-hidden
            className={cn(
              "size-5 shrink-0 text-muted-foreground transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </button>
      </h4>
      <div
        id={`${idBase}-panel`}
        role="region"
        aria-labelledby={`${idBase}-btn`}
        hidden={!open}
        className="grid gap-3 px-3 pb-3 sm:px-4 sm:pb-4"
      >
        {group.core.length > 0 && <CardGrid items={group.core} mode={mode} />}
        {group.other.length > 0 && (
          <div className="grid gap-2">
            <h5 className="pt-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Other subjects
            </h5>
            <CardGrid items={group.other} mode={mode} />
          </div>
        )}
      </div>
    </div>
  );
}

function CardGrid({ items, mode }: { items: DashboardItem[]; mode: Mode }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((c) => (
        <CourseCard key={c.courseId} course={c} mode={mode} />
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */

const smallButton = "h-11 sm:h-9";

function CourseCard({ course, mode }: { course: DashboardItem; mode: Mode }) {
  const admin = mode === "admin";
  const codeLine = courseCodeLine(course);
  return (
    <li
      className="flex flex-col gap-2.5 rounded-card border bg-surface p-3.5 shadow-card"
      data-testid="my-course"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-lg font-heading text-sm font-bold text-primary"
          style={{ backgroundColor: course.tint }}
        >
          {course.symbol}
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p
            className="line-clamp-2 font-heading leading-snug font-semibold text-ink"
            title={course.title}
          >
            {course.title}
          </p>
          {(codeLine || admin) && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {codeLine && (
                <p
                  className="text-xs whitespace-nowrap text-muted-foreground"
                  data-testid="course-code"
                >
                  {codeLine}
                </p>
              )}
              {admin && (
                <Badge
                  variant={course.isPublished ? "default" : "neutral"}
                  className={cn(
                    "h-5 px-2 text-[11px]",
                    course.isPublished && "bg-primary text-white",
                  )}
                  data-testid="course-status"
                >
                  {course.isPublished ? "Published" : "Draft"}
                </Badge>
              )}
            </div>
          )}
        </div>
      </div>
      {admin ? (
        <AdminDetails course={course} />
      ) : (
        <StudentDetails course={course} />
      )}
    </li>
  );
}

function AdminDetails({ course }: { course: DashboardItem }) {
  const edit = `/admin/courses/${course.courseId}`;
  const students = course.students ?? 0;
  return (
    <div className="mt-auto flex flex-wrap items-end justify-between gap-2">
      {course.lessons === 0 ? (
        <div className="grid gap-0.5 text-sm">
          <span className="text-muted-foreground">No lessons yet</span>
          <Link
            href={edit}
            className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline-offset-4 hover:underline sm:min-h-0"
          >
            <PlusIcon aria-hidden className="size-4" /> Add lessons
            <span className="sr-only"> to {course.title}</span>
          </Link>
        </div>
      ) : (
        <p
          className="text-sm text-muted-foreground"
          data-testid="course-counts"
        >
          {course.lessons} {course.lessons === 1 ? "lesson" : "lessons"} ·{" "}
          {students} {students === 1 ? "student" : "students"}
        </p>
      )}
      <div className="ml-auto flex gap-2">
        <Link
          href={edit}
          className={cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            smallButton,
          )}
        >
          <PencilIcon aria-hidden /> Edit
          <span className="sr-only"> {course.title}</span>
        </Link>
        {course.lessons > 0 && (
          <Link
            href={coursePlayerPath(course.slug)}
            className={cn(buttonVariants({ size: "sm" }), smallButton)}
          >
            Open<span className="sr-only"> {course.title}</span>
          </Link>
        )}
      </div>
    </div>
  );
}

function StudentDetails({ course }: { course: DashboardItem }) {
  const left = course.daysLeft;
  const soon = left !== null && left <= EXPIRY_WARNING_DAYS;
  const action =
    course.percent >= 100 ? "Review" : course.done > 0 ? "Continue" : "Start";
  return (
    <>
      <div className="grid gap-1.5">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="text-muted-foreground">
            {course.done} of {course.lessons}{" "}
            {course.lessons === 1 ? "lesson" : "lessons"}
          </span>
          <span className="font-medium text-ink">
            <span data-testid="progress-percent">{course.percent}%</span>
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`${course.title} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={course.percent}
          className="h-1.5 overflow-hidden rounded-full bg-primary-soft"
        >
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${course.percent}%` }}
          />
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        {course.expiresAt ? (
          <p
            className={cn(
              "inline-flex items-center gap-1 text-xs",
              soon ? "font-medium text-warning" : "text-muted-foreground",
            )}
            data-testid="expiry"
          >
            {soon ? (
              <ClockIcon aria-hidden className="size-3.5" />
            ) : (
              <CalendarIcon aria-hidden className="size-3.5" />
            )}
            {soon
              ? `Access ends in ${left} ${left === 1 ? "day" : "days"}`
              : `Access until ${formatDate(course.expiresAt)}`}
          </p>
        ) : (
          <span />
        )}
        <Link
          href={coursePlayerPath(course.slug)}
          className={cn(
            buttonVariants({
              variant: action === "Review" ? "secondary" : "default",
              size: "sm",
            }),
            smallButton,
            "ml-auto",
          )}
        >
          {action}
          <span className="sr-only"> {course.title}</span>
        </Link>
      </div>
    </>
  );
}
