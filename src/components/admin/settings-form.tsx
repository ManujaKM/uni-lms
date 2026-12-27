"use client";

import { useActionState } from "react";

import {
  Field,
  FieldError,
  FormAlert,
  SELECT_CLASS,
  SubmitButton,
} from "@/components/auth/form-parts";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AdminFormState } from "@/lib/admin/actions";
import { saveSiteSettings } from "@/lib/settings/actions";
import { isoToColomboLocal, type SiteSettings } from "@/lib/settings/schema";

function Group({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="grid gap-4 rounded-xl border p-4 sm:p-5">
      <legend className="px-1 font-heading text-lg font-semibold text-foreground">
        {title}
      </legend>
      <p className="-mt-2 text-sm text-muted-foreground">{description}</p>
      {children}
    </fieldset>
  );
}

export function SettingsForm({
  settings,
  lessons,
}: {
  settings: SiteSettings;
  lessons: { value: string; label: string }[];
}) {
  const [state, action] = useActionState<AdminFormState, FormData>(
    saveSiteSettings,
    {},
  );
  const fe = state.fieldErrors;
  // After a save (or a failed save) show what was submitted.
  const v = (name: string, fallback: string) =>
    state.values?.[name] ?? fallback;
  const { announcementBar: ann, homeSample, leadMagnet } = settings;
  const sampleLesson = v("sample_lesson_id", homeSample.lesson_id ?? "");

  return (
    <form action={action} className="grid gap-6" noValidate>
      <FormAlert error={state.error} message={state.message} />

      <Group
        title="Announcement bar"
        description="Slim bar at the very top of every page. Leave the text empty to hide it. Visitors can dismiss it; changing the text shows it again."
      >
        <Field
          label="Text"
          name="ann_text"
          maxLength={160}
          placeholder="Y1S1 crash courses are open · Exams start in 21 days"
          defaultValue={v("ann_text", ann.text)}
          errors={fe?.ann_text}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Link text"
            name="ann_link_label"
            maxLength={40}
            defaultValue={v("ann_link_label", ann.link_label)}
            errors={fe?.ann_link_label}
          />
          <Field
            label="Link"
            name="ann_link_href"
            maxLength={500}
            placeholder="/courses"
            hint="A site path like /courses, or an https:// link."
            defaultValue={v("ann_link_href", ann.link_href)}
            errors={fe?.ann_link_href}
          />
        </div>
        <Field
          label="Hide after (Sri Lanka time, optional)"
          name="ann_ends_at"
          type="datetime-local"
          defaultValue={v("ann_ends_at", isoToColomboLocal(ann.ends_at))}
          errors={fe?.ann_ends_at}
        />
      </Group>

      <Group
        title="Free sample lesson"
        description="A free-preview video lesson shown on the home page. Only free-preview video lessons of published courses can be chosen. Choose none to hide the section."
      >
        <div className="grid gap-2">
          <Label htmlFor="sample_lesson_id">Lesson</Label>
          <select
            key={sampleLesson}
            id="sample_lesson_id"
            name="sample_lesson_id"
            defaultValue={sampleLesson}
            aria-invalid={fe?.sample_lesson_id ? true : undefined}
            aria-describedby={
              fe?.sample_lesson_id ? "sample_lesson_id-error" : undefined
            }
            className={SELECT_CLASS}
          >
            <option value="">None (hide the section)</option>
            {lessons.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
          {lessons.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No free-preview video lessons yet. Mark a video lesson as a free
              preview in a published course first.
            </p>
          )}
          <FieldError
            id="sample_lesson_id-error"
            errors={fe?.sample_lesson_id}
          />
        </div>
        {[1, 2, 3].map((n) => (
          <Field
            key={n}
            label={`What you'll learn: point ${n}`}
            name={`sample_point_${n}`}
            maxLength={120}
            defaultValue={v(
              `sample_point_${n}`,
              homeSample.points[n - 1] ?? "",
            )}
            errors={fe?.[`sample_point_${n}`]}
          />
        ))}
      </Group>

      <Group
        title="Pricing and payments"
        description="Used by the pricing cards and the “How payment works” steps."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Semester bundle discount (%)"
            name="bundle_discount"
            type="number"
            inputMode="numeric"
            min={0}
            max={60}
            defaultValue={v(
              "bundle_discount",
              String(settings.bundleDiscountPercent),
            )}
            errors={fe?.bundle_discount}
          />
          <Field
            label="Access opens within (hours)"
            name="approval_hours"
            type="number"
            inputMode="numeric"
            min={1}
            max={168}
            defaultValue={v("approval_hours", String(settings.approvalHours))}
            errors={fe?.approval_hours}
          />
        </div>
      </Group>

      <Group
        title="Free resource"
        description="The free practice set offered before the final call to action. The section is hidden until a PDF link is set."
      >
        <Field
          label="Title"
          name="lead_title"
          maxLength={100}
          defaultValue={v("lead_title", leadMagnet.title)}
          errors={fe?.lead_title}
        />
        <div className="grid gap-2">
          <Label htmlFor="lead_description">Description</Label>
          <Textarea
            id="lead_description"
            name="lead_description"
            rows={3}
            maxLength={300}
            defaultValue={v("lead_description", leadMagnet.description)}
            aria-invalid={fe?.lead_description ? true : undefined}
            aria-describedby={
              fe?.lead_description ? "lead_description-error" : undefined
            }
            className="text-base md:text-sm"
          />
          <FieldError
            id="lead_description-error"
            errors={fe?.lead_description}
          />
        </div>
        <Field
          label="PDF link"
          name="lead_pdf_path"
          maxLength={500}
          placeholder="https://… or /downloads/practice-set.pdf"
          hint="Shown only after the form is sent. Use a public link (for example a Google Drive “anyone with the link” share) or a file in the site's public folder."
          defaultValue={v("lead_pdf_path", leadMagnet.pdf_path)}
          errors={fe?.lead_pdf_path}
        />
        <Field
          label="WhatsApp channel link (optional)"
          name="lead_channel_url"
          maxLength={300}
          placeholder="https://whatsapp.com/channel/…"
          hint="Empty: the button opens a WhatsApp chat with you instead."
          defaultValue={v("lead_channel_url", leadMagnet.whatsapp_channel_url)}
          errors={fe?.lead_channel_url}
        />
      </Group>

      <div className="sm:max-w-xs">
        <SubmitButton pendingText="Saving…">Save settings</SubmitButton>
      </div>
    </form>
  );
}
