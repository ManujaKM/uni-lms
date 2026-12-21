"use client";

import Form from "next/form";
import Link from "next/link";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { UNIVERSITIES } from "@/lib/auth/constants";

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-background px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

/**
 * GET form: filters live in the URL (?university=&year=&semester=), so results
 * are shareable and work without JavaScript. With JS, changing a select
 * submits immediately (client-side navigation via next/form).
 */
export function CourseFilters({
  university,
  year,
  semester,
}: {
  university?: string;
  year?: number;
  semester?: number;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const submit = () => formRef.current?.requestSubmit();
  const active = Boolean(university || year || semester);

  return (
    <Form
      ref={formRef}
      action="/courses"
      scroll={false}
      className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end"
    >
      <div className="col-span-2 grid gap-1.5 sm:col-span-1">
        <Label htmlFor="university">University</Label>
        <select
          id="university"
          name="university"
          defaultValue={university ?? ""}
          onChange={submit}
          className={selectClass}
        >
          <option value="">All universities</option>
          {UNIVERSITIES.filter((u) => u !== "Other").map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="year">Year</Label>
        <select
          id="year"
          name="year"
          defaultValue={year ? String(year) : ""}
          onChange={submit}
          className={selectClass}
        >
          <option value="">Any year</option>
          {[1, 2, 3, 4].map((y) => (
            <option key={y} value={y}>
              Year {y}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="semester">Semester</Label>
        <select
          id="semester"
          name="semester"
          defaultValue={semester ? String(semester) : ""}
          onChange={submit}
          className={selectClass}
        >
          <option value="">Any semester</option>
          {[1, 2].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>
      </div>
      <div className="col-span-2 flex gap-2 sm:col-span-1">
        {/* Visible without JS; with JS the selects auto-submit. */}
        <noscript>
          <Button type="submit" className="h-11">
            Apply
          </Button>
        </noscript>
        {active && (
          <Link
            href="/courses"
            scroll={false}
            className="inline-flex h-11 items-center px-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Clear filters
          </Link>
        )}
      </div>
    </Form>
  );
}
