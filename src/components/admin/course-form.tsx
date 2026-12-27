"use client";

import { useActionState, useState } from "react";

import {
  CheckboxField,
  Field,
  FormAlert,
  SelectField,
  SubmitButton,
} from "@/components/auth/form-parts";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveCourse, type AdminFormState } from "@/lib/admin/actions";
import { slugify, suggestShortCode } from "@/lib/admin/validation";
import { UNIVERSITIES } from "@/lib/auth/constants";
import { courseArt } from "@/lib/courses/subject";
import type { Course } from "@/types";

const YEARS = [1, 2, 3, 4].map((y) => ({
  value: String(y),
  label: `Year ${y}`,
}));
const SEMESTERS = [1, 2].map((s) => ({
  value: String(s),
  label: `Semester ${s}`,
}));

export function CourseForm({ course }: { course?: Course }) {
  const [state, action] = useActionState<AdminFormState, FormData>(
    saveCourse,
    {},
  );
  const fe = state.fieldErrors;
  const v = state.values;

  // New courses: the slug follows the title until the admin edits it.
  const [title, setTitle] = useState(v?.title ?? course?.title ?? "");
  const [slug, setSlug] = useState(v?.slug ?? course?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(course));
  const [shortCode, setShortCode] = useState(
    v?.shortCode ?? course?.short_code ?? "",
  );
  const [codeTouched, setCodeTouched] = useState(Boolean(course));
  const [symbol, setSymbol] = useState(v?.symbol ?? course?.symbol ?? "");
  const [tint, setTint] = useState(v?.tint ?? course?.tint ?? "");
  const art = courseArt({ title, short_code: shortCode, symbol, tint });

  return (
    <form action={action} className="grid gap-5" noValidate>
      <FormAlert error={state.error} message={state.message} />
      {course && <input type="hidden" name="courseId" value={course.id} />}

      <Field
        label="Title"
        name="title"
        required
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (!slugTouched) setSlug(slugify(e.target.value));
          if (!codeTouched) setShortCode(suggestShortCode(e.target.value));
        }}
        errors={fe?.title}
      />
      <Field
        label="URL slug"
        name="slug"
        required
        value={slug}
        onChange={(e) => {
          setSlugTouched(true);
          setSlug(e.target.value);
        }}
        hint={`Page address: /courses/${slug || "…"}${course ? " (changing it breaks old links)" : ""}`}
        errors={fe?.slug}
      />
      <Field
        label="Short code"
        name="shortCode"
        required
        maxLength={8}
        autoCapitalize="characters"
        className="sm:max-w-64"
        value={shortCode}
        onChange={(e) => {
          setCodeTouched(true);
          setShortCode(e.target.value.toUpperCase());
        }}
        hint={`Used in payment references, e.g. ${shortCode || "DSA"}-10023.${course ? " Changing it does not change references already given out." : ""}`}
        errors={fe?.shortCode}
      />

      <fieldset className="grid gap-5 rounded-card border p-4 sm:p-5">
        <legend className="px-1 text-sm font-semibold text-foreground">
          Module details and card
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Module code"
            name="code"
            maxLength={10}
            autoCapitalize="characters"
            placeholder="SCS1301"
            defaultValue={v?.code ?? course?.code ?? ""}
            hint="Official code. Shown on cards; students can search for it."
            errors={fe?.code}
          />
          <Field
            label="Credits"
            name="credits"
            type="number"
            inputMode="numeric"
            min={1}
            max={12}
            step={1}
            defaultValue={
              v?.credits ?? (course?.credits ? String(course.credits) : "")
            }
            errors={fe?.credits}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
          <Field
            label="Card symbol"
            name="symbol"
            maxLength={6}
            placeholder={art.symbol}
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            hint="Up to 6 characters, e.g. C, ∧∨, [A]."
            errors={fe?.symbol}
          />
          <Field
            label="Card colour"
            name="tint"
            maxLength={7}
            placeholder="#E8EDF8"
            value={tint}
            onChange={(e) => setTint(e.target.value)}
            hint="Hex colour. Light tints work best."
            errors={fe?.tint}
          />
          <div className="grid gap-2">
            <span className="text-sm font-medium">Preview</span>
            <div
              aria-hidden
              className="flex h-11 w-28 items-center justify-center rounded-lg border font-heading text-lg font-bold text-primary"
              style={{ backgroundColor: art.tint }}
            >
              {art.symbol}
            </div>
          </div>
        </div>
        <CheckboxField
          label="Featured"
          name="isFeatured"
          defaultChecked={course?.is_featured ?? false}
          hint="Shown in “Featured courses” on the home page once published."
        />
      </fieldset>

      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={7}
          defaultValue={v?.description ?? course?.description ?? ""}
          className="text-base md:text-sm"
          aria-invalid={fe?.description ? true : undefined}
        />
        <p className="text-xs text-muted-foreground">
          Shown on the course page. Leave a blank line between paragraphs.
        </p>
        {fe?.description && (
          <p className="text-sm text-destructive">{fe.description[0]}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField
          label="University"
          name="university"
          options={UNIVERSITIES}
          defaultValue={v?.university ?? course?.university}
          errors={fe?.university}
        />
        <SelectField
          label="Year"
          name="year"
          options={YEARS}
          defaultValue={v?.year ?? (course ? String(course.year) : undefined)}
          errors={fe?.year}
        />
        <SelectField
          label="Semester"
          name="semester"
          options={SEMESTERS}
          defaultValue={
            v?.semester ?? (course ? String(course.semester) : undefined)
          }
          errors={fe?.semester}
        />
      </div>

      <Field
        label="Price (LKR)"
        name="priceLkr"
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        required
        defaultValue={v?.priceLkr ?? (course ? String(course.price_lkr) : "")}
        hint="Whole rupees, e.g. 4500. Use 0 for a free course."
        errors={fe?.priceLkr}
      />

      <CheckboxField
        label="Published"
        name="isPublished"
        defaultChecked={course?.is_published ?? false}
        hint="Published courses appear on the website. Leave unticked while you build it."
      />

      <div className="sm:max-w-xs">
        <SubmitButton pendingText="Saving…">
          {course ? "Save changes" : "Create course"}
        </SubmitButton>
      </div>
    </form>
  );
}
