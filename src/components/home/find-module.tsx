import { ArrowRight, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { UNIVERSITIES } from "@/lib/auth/constants";

const TERMS = [1, 2, 3, 4].flatMap((y) =>
  [1, 2].map((s) => ({
    value: `${y}-${s}`,
    label: `Year ${y} · Semester ${s}`,
  })),
);

/** Plain GET form to /courses, so it works before JavaScript loads. */
export function FindModule() {
  return (
    <form
      action="/courses"
      className="rounded-card border bg-surface p-4 shadow-card sm:p-5"
      aria-labelledby="find-module-title"
    >
      <p
        id="find-module-title"
        className="flex items-center gap-2 font-heading text-base font-semibold text-ink"
      >
        <Search aria-hidden className="size-4 text-primary" />
        Find your module
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="fm-university" className="sr-only">
            University
          </label>
          <NativeSelect id="fm-university" name="university" defaultValue="">
            <option value="">Any university</option>
            {UNIVERSITIES.filter((u) => u !== "Other").map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div>
          <label htmlFor="fm-term" className="sr-only">
            Year and semester
          </label>
          <NativeSelect id="fm-term" name="term" defaultValue="">
            <option value="">Any year / semester</option>
            {TERMS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </NativeSelect>
        </div>
        <Button type="submit" className="sm:col-span-2">
          Show my courses
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </form>
  );
}
