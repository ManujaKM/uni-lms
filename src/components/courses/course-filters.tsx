"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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
      <MobileFilters
        university={university}
        year={year}
        semester={semester}
        q={q}
      />
      <Form
        ref={formRef}
        action="/courses"
        scroll={false}
        className="hidden gap-4 rounded-card border bg-surface p-6 shadow-card md:grid md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_0.8fr]"
      >
        <div className="col-span-2 grid gap-2 lg:col-span-1">
          <Label htmlFor="q">Search</Label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="q"
              name="q"
              type="search"
              defaultValue={q ?? ""}
              placeholder="Module name or code"
              maxLength={60}
              className="pl-12"
            />
          </div>
        </div>
        <div className="col-span-2 grid gap-2 lg:col-span-1">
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
        <div className="grid gap-2">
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
        <div className="grid gap-2">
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
                "inline-flex h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors duration-150 sm:h-9",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-surface text-foreground hover:border-primary/40 hover:bg-primary-soft hover:text-primary-hover",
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
            className="inline-flex h-11 items-center gap-1 rounded-full px-4 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:h-9"
          >
            <X aria-hidden className="size-4" />
            Clear filters
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * Phones: the search box stays on the page; university / year / semester open
 * in a bottom sheet and apply together with "Apply" (same URL parameters).
 */
function MobileFilters({ university, year, semester, q }: Props) {
  const [open, setOpen] = useState(false);
  const count = [university, year, semester].filter(Boolean).length;

  return (
    <div className="flex gap-2 md:hidden">
      <Form action="/courses" scroll={false} className="relative flex-1">
        <Label htmlFor="q-mobile" className="sr-only">
          Search modules
        </Label>
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="q-mobile"
          name="q"
          type="search"
          enterKeyHint="search"
          defaultValue={q ?? ""}
          placeholder="Module name or code"
          maxLength={60}
          className="h-12 pl-12"
        />
        {university && (
          <input type="hidden" name="university" value={university} />
        )}
        {year && <input type="hidden" name="year" value={year} />}
        {semester && <input type="hidden" name="semester" value={semester} />}
      </Form>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={<Button variant="secondary" className="h-12 shrink-0 px-4" />}
        >
          <SlidersHorizontal aria-hidden />
          Filters
          {count > 0 && (
            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {count}
              <span className="sr-only"> active</span>
            </span>
          )}
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="max-h-[85svh] rounded-t-band bg-surface pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <SheetHeader className="px-6 pt-6">
            <SheetTitle className="text-h3">Filter courses</SheetTitle>
            <SheetDescription>
              Choose your university, year and semester.
            </SheetDescription>
          </SheetHeader>
          <Form
            action="/courses"
            scroll={false}
            onSubmit={() => setOpen(false)}
            className="flex flex-col gap-4 overflow-y-auto px-6"
          >
            {q && <input type="hidden" name="q" value={q} />}
            <div className="grid gap-2">
              <Label htmlFor="university-mobile">University</Label>
              <NativeSelect
                id="university-mobile"
                name="university"
                defaultValue={university ?? ""}
              >
                <option value="">All universities</option>
                {UNIVERSITIES.filter((u) => u !== "Other").map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="year-mobile">Year</Label>
                <NativeSelect
                  id="year-mobile"
                  name="year"
                  defaultValue={year ? String(year) : ""}
                >
                  <option value="">Any</option>
                  {[1, 2, 3, 4].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="semester-mobile">Semester</Label>
                <NativeSelect
                  id="semester-mobile"
                  name="semester"
                  defaultValue={semester ? String(semester) : ""}
                >
                  <option value="">Any</option>
                  {[1, 2].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </div>
            <div className="mt-2 flex flex-col gap-2">
              <Button type="submit" size="lg" className="w-full">
                Apply
              </Button>
              {count > 0 && (
                <Link
                  href={filtersHref({ q })}
                  scroll={false}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center text-base font-medium text-muted-foreground hover:text-foreground"
                >
                  Clear filters
                </Link>
              )}
            </div>
          </Form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
