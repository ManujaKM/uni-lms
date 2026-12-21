"use client";

import { useActionState } from "react";

import {
  Field,
  FieldError,
  FormAlert,
  SelectField,
  SubmitButton,
} from "@/components/auth/form-parts";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AdminFormState } from "@/lib/admin/actions";
import { saveAnnouncement } from "@/lib/announcements/actions";

export function AnnouncementForm({
  courses,
  announcement,
}: {
  courses: {
    id: string;
    title: string;
    university: string;
    is_published: boolean;
  }[];
  announcement?: {
    id: string;
    course_id: string | null;
    title: string;
    message: string;
  };
}) {
  const [state, action] = useActionState<AdminFormState, FormData>(
    saveAnnouncement,
    {},
  );
  const fe = state.fieldErrors;
  const v = state.values;
  const options = [
    { value: "all", label: "Everyone (all students)" },
    ...courses.map((c) => ({
      value: c.id,
      label: `${c.title} · ${c.university}${c.is_published ? "" : " (draft)"}`,
    })),
  ];

  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert error={state.error} />
      {announcement && (
        <input type="hidden" name="announcementId" value={announcement.id} />
      )}
      <SelectField
        label="Who should see this?"
        name="audience"
        options={options}
        defaultValue={
          v?.audience ??
          (announcement ? (announcement.course_id ?? "all") : "all")
        }
        errors={fe?.audience}
      />
      <Field
        label="Title"
        name="title"
        required
        maxLength={120}
        defaultValue={v?.title ?? announcement?.title}
        errors={fe?.title}
      />
      <div className="grid gap-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          name="message"
          rows={6}
          maxLength={2000}
          defaultValue={v?.message ?? announcement?.message ?? ""}
          className="text-base md:text-sm"
          aria-invalid={fe?.message ? true : undefined}
        />
        <p className="text-xs text-muted-foreground">
          Plain text. Links (https://…) become clickable.
        </p>
        <FieldError id="message-error" errors={fe?.message} />
      </div>
      <div className="sm:max-w-xs">
        <SubmitButton pendingText="Saving…">
          {announcement ? "Save changes" : "Post announcement"}
        </SubmitButton>
      </div>
    </form>
  );
}
