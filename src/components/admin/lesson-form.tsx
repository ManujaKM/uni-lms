"use client";

import {
  CalendarIcon,
  FileTextIcon,
  Loader2Icon,
  PlayCircleIcon,
  UploadIcon,
} from "lucide-react";
import { useActionState, useState } from "react";

import {
  CheckboxField,
  Field,
  FormAlert,
  SelectField,
  SubmitButton,
} from "@/components/auth/form-parts";
import { Label } from "@/components/ui/label";
import {
  createLessonUpload,
  saveLesson,
  type AdminFormState,
} from "@/lib/admin/actions";
import { MAX_PDF_BYTES } from "@/lib/admin/validation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Lesson, LessonType } from "@/types";
import { STORAGE_BUCKETS } from "@/types";

const TYPES: {
  value: LessonType;
  label: string;
  icon: typeof PlayCircleIcon;
  hint: string;
}[] = [
  {
    value: "video",
    label: "Video",
    icon: PlayCircleIcon,
    hint: "Hosted on Bunny Stream",
  },
  {
    value: "pdf",
    label: "PDF",
    icon: FileTextIcon,
    hint: "Notes or past papers",
  },
  {
    value: "live",
    label: "Live class",
    icon: CalendarIcon,
    hint: "Zoom or Google Meet",
  },
];

/** ISO timestamp -> "YYYY-MM-DDTHH:mm" in Sri Lanka time, for datetime-local. */
function toColomboInput(iso: string | null | undefined) {
  if (!iso) return "";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Colombo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function LessonForm({
  courseId,
  sections,
  lesson,
  defaultSectionId,
}: {
  courseId: string;
  sections: { id: string; title: string }[];
  lesson?: Lesson;
  defaultSectionId?: string;
}) {
  const [state, action] = useActionState<AdminFormState, FormData>(
    saveLesson,
    {},
  );
  const fe = state.fieldErrors;
  const v = state.values;

  const [type, setType] = useState<LessonType>(
    (v?.type as LessonType) ?? lesson?.type ?? "video",
  );

  return (
    <form action={action} className="grid gap-5" noValidate>
      <FormAlert error={state.error} />
      <input type="hidden" name="courseId" value={courseId} />
      {lesson && <input type="hidden" name="lessonId" value={lesson.id} />}

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Lesson type</legend>
        {/* The submitted value comes from state: React resets the form after a
            failed save, which would put the radios back to their first value. */}
        <input type="hidden" name="type" value={type} />
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <label
              key={t.value}
              className={cn(
                "flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border p-2 text-center text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                type === t.value
                  ? "border-primary bg-primary/5 font-medium"
                  : "hover:bg-muted",
              )}
            >
              <input
                type="radio"
                name="type-choice"
                value={t.value}
                checked={type === t.value}
                onChange={() => setType(t.value)}
                className="sr-only"
              />
              <t.icon className="size-5" aria-hidden />
              {t.label}
              <span className="hidden text-xs font-normal text-muted-foreground sm:block">
                {t.hint}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        label="Title"
        name="title"
        required
        defaultValue={v?.title ?? lesson?.title}
        errors={fe?.title}
      />

      <SelectField
        label="Section"
        name="sectionId"
        options={sections.map((s) => ({ value: s.id, label: s.title }))}
        defaultValue={v?.sectionId ?? lesson?.section_id ?? defaultSectionId}
        errors={fe?.sectionId}
      />

      {type === "video" && (
        <Field
          label="Bunny video ID"
          name="bunnyVideoId"
          required
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. 7d3f2c1a-5b6e-4f8a-9c0d-1e2f3a4b5c6d"
          defaultValue={v?.bunnyVideoId ?? lesson?.bunny_video_id ?? ""}
          hint="Bunny Stream → your library → the video → copy its Video ID."
          errors={fe?.bunnyVideoId}
        />
      )}

      {type === "pdf" && (
        <PdfUpload
          courseId={courseId}
          initialPath={v?.filePath ?? lesson?.file_path ?? ""}
          errors={fe?.filePath}
        />
      )}

      {type === "live" && (
        <>
          <Field
            label="Meeting link"
            name="liveUrl"
            type="url"
            inputMode="url"
            required
            placeholder="https://zoom.us/j/… or https://meet.google.com/…"
            defaultValue={v?.liveUrl ?? lesson?.live_url ?? ""}
            hint="Only enrolled students will see this link."
            errors={fe?.liveUrl}
          />
          <Field
            label="Date and time (Sri Lanka time)"
            name="liveAt"
            type="datetime-local"
            required
            defaultValue={v?.liveAt ?? toColomboInput(lesson?.live_at)}
            errors={fe?.liveAt}
          />
        </>
      )}

      {type !== "live" && (
        <CheckboxField
          label="Free preview"
          name="isFreePreview"
          defaultChecked={lesson?.is_free_preview ?? false}
          hint="Anyone can watch or read this lesson without enrolling."
        />
      )}

      <div className="sm:max-w-xs">
        <SubmitButton pendingText="Saving…">
          {lesson ? "Save lesson" : "Add lesson"}
        </SubmitButton>
      </div>
    </form>
  );
}

/**
 * Uploads straight from the browser to the private "lesson-files" bucket
 * using a one-time signed URL created by the server (admin-only).
 */
function PdfUpload({
  courseId,
  initialPath,
  errors,
}: {
  courseId: string;
  initialPath: string;
  errors?: string[];
}) {
  const [path, setPath] = useState(initialPath);
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">(
    initialPath ? "done" : "idle",
  );
  const [message, setMessage] = useState<string | null>(null);
  const fileName = path ? path.split("/").pop() : null;

  async function upload(file: File) {
    setMessage(null);
    if (file.type !== "application/pdf") {
      setStatus("error");
      setMessage("Please choose a PDF file.");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setStatus("error");
      setMessage("PDF must be 50 MB or smaller.");
      return;
    }

    setStatus("uploading");
    const ticket = await createLessonUpload({
      courseId,
      fileName: file.name,
      fileSize: file.size,
      contentType: file.type,
    });
    if ("error" in ticket) {
      setStatus("error");
      setMessage(ticket.error);
      return;
    }

    const { error } = await createClient()
      .storage.from(STORAGE_BUCKETS.lessonFiles)
      .uploadToSignedUrl(ticket.path, ticket.token, file, {
        contentType: "application/pdf",
      });
    if (error) {
      setStatus("error");
      setMessage("Upload failed. Check your connection and try again.");
      return;
    }
    setPath(ticket.path);
    setStatus("done");
  }

  const shownErrors = message ? [message] : errors;

  return (
    <div className="grid gap-2">
      <Label htmlFor="pdf-file">PDF file</Label>
      <input
        type="hidden"
        name="filePath"
        value={status === "done" ? path : ""}
      />
      <label
        htmlFor="pdf-file"
        className={cn(
          "flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-4 text-center text-sm hover:bg-muted",
          shownErrors?.length && "border-destructive",
        )}
      >
        {status === "uploading" ? (
          <>
            <Loader2Icon className="size-5 animate-spin" aria-hidden />
            Uploading…
          </>
        ) : status === "done" && fileName ? (
          <>
            <FileTextIcon className="size-5" aria-hidden />
            <span className="font-medium break-all">{fileName}</span>
            <span className="text-xs text-muted-foreground">
              Tap to replace
            </span>
          </>
        ) : (
          <>
            <UploadIcon className="size-5" aria-hidden />
            <span className="font-medium">Choose a PDF</span>
            <span className="text-xs text-muted-foreground">Up to 50 MB</span>
          </>
        )}
      </label>
      <input
        id="pdf-file"
        type="file"
        accept="application/pdf"
        className="sr-only"
        disabled={status === "uploading"}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file);
          e.target.value = "";
        }}
      />
      {shownErrors?.length ? (
        <p role="alert" className="text-sm text-destructive">
          {shownErrors[0]}
        </p>
      ) : null}
    </div>
  );
}
