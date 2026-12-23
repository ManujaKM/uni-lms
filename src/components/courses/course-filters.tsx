"use client";

import { Search, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { UNIVERSITIES } from "@/lib/auth/constants";
import { cn } from "@/lib/utils";

/** Quick picks for the most common terms (1st and 2nd year). */
const TERM_PILLS = [
  { year: 1, semester: 1 },
  { year: 1, semester: 2 },
  { year: 2, semester: 1 },
  { year: 2, semester: 2 },
];

type Props = {
  university?: string;
  year?: number;
  semester?: number;
  q?: string;
};

function filtersHref(f: Props) {
  const p = new URLSearchParams();
  if (f.university) p.set("university", f.university);
  if (f.year) p.set("year", String(f.year));
  if (f.semester) p.set("semester", String(f.semester));
  if (f.q) p.set("q", f.q);
  const qs = p.toString();
  return qs ? `/courses?${qs}` : "/courses";
}

/**
 * GET form: filters live in the URL (?university=&year=&semester=&q=), so
 * results are shareable and work without JavaScript. With JS, changing a
 * select submits immediately (client-side navigation via next/form).
 */
export function CourseFilters({ university, year, semester, q }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const submit = () => formRef.current?.requestSubmit();
  const active = Boolean(university || year || semester || q);

  return (
    <div className="flex flex-col gap-4">
      <Form
        ref={formRef}
        action="/courses"
        scroll={false}
        className="grid grid-cols-2 gap-3 rounded-card border bg-surface p-4 shadow-card sm:p-5 lg:grid-cols-[1.3fr_1fr_0.8fr_0.8fr]"
      >
        <div className="col-span-2 grid gap-1.5 lg:col-span-1">
          <Label htmlFor="q">Search</Label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="q"
              name="q"
              type="search"
              defaultValue={q ?? ""}
              placeholder="Module name or code"
              maxLength={60}
              className="pl-10"
            />
          </div>
        </div>
        <div className="col-span-2 grid gap-1.5 lg:col-span-1">
          <Label htmlFor="university">University</Label>
          <NativeSelect
            id="university"
            name="university"
            defaultValue={university ?? ""}
            onChange={submit}
          >
            <option value="">All universities</option>
            {UNIVERSITIES.filter((u) => u !== "Other").map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="year">Year</Label>
          <NativeSelect
            id="year"
            name="year"
            defaultValue={year ? String(year) : ""}
            onChange={submit}
          >
            <option value="">Any</option>
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="semester">Semester</Label>
          <NativeSelect
            id="semester"
            name="semester"
            defaultValue={semester ? String(semester) : ""}
            onChange={submit}
          >
            <option value="">Any</option>
            {[1, 2].map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </NativeSelect>
        </div>
        {/* Enter in the search box submits; this button is for touch screens and no-JS. */}
        <Button
          type="submit"
          variant="secondary"
          className="sr-only focus:not-sr-only"
        >
          Apply filters
        </Button>
      </Form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-medium text-muted-foreground">
          Quick pick:
        </span>
        {TERM_PILLS.map((t) => {
          const selected = year === t.year && semester === t.semester;
          return (
            <Link
              key={`${t.year}-${t.semester}`}
              href={filtersHref(
                selected
                  ? { university, q }
                  : { university, q, year: t.year, semester: t.semester },
              )}
              scroll={false}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-semibold transition-colors duration-150",
                selected
                  ? "border-primary bg-primary text-white"
                  : "bg-surface text-ink hover:border-primary/40 hover:bg-primary-soft hover:text-primary-hover",
              )}
            >
              Year {t.year} · Sem {t.semester}
            </Link>
          );
        })}
        {active && (
          <Link
            href="/courses"
            scroll={false}
            className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-ink"
          >
            <X aria-hidden className="size-4" />
            Clear filters
          </Link>
        )}
      </div>
    </div>
  );
}
