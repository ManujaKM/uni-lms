"use client";

import { Loader2Icon } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  addSection,
  renameSection,
  type AdminFormState,
} from "@/lib/admin/actions";

export function AddSectionForm({ courseId }: { courseId: string }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    addSection,
    {},
  );
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep focus in the field so several sections can be added quickly.
  useEffect(() => {
    if (state.message) inputRef.current?.focus();
  }, [state]);

  return (
    <form
      action={action}
      className="grid gap-2 rounded-xl border border-dashed p-4"
    >
      <input type="hidden" name="courseId" value={courseId} />
      <label htmlFor="new-section" className="text-sm font-medium">
        Add a section
      </label>
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          id="new-section"
          name="title"
          placeholder="e.g. Week 3: Trees"
          className="h-11"
          defaultValue={state.values?.title}
          aria-invalid={state.fieldErrors?.title ? true : undefined}
          // Locked while saving: React clears the form when the save finishes,
          // which would wipe anything typed in the meantime.
          readOnly={pending}
          required
        />
        <Button type="submit" className="h-11 px-4" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />}
          Add
        </Button>
      </div>
      {(state.fieldErrors?.title || state.error) && (
        <p className="text-sm text-destructive">
          {state.fieldErrors?.title?.[0] ?? state.error}
        </p>
      )}
    </form>
  );
}

export function RenameSectionForm({
  sectionId,
  title,
}: {
  sectionId: string;
  title: string;
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    renameSection,
    {},
  );
  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="sectionId" value={sectionId} />
      <div className="flex gap-2">
        <Input
          name="title"
          defaultValue={title}
          aria-label="Section title"
          className="h-10"
          required
        />
        <Button
          type="submit"
          variant="outline"
          className="h-10"
          disabled={pending}
        >
          {pending && <Loader2Icon className="animate-spin" />}
          Save
        </Button>
      </div>
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state.message && (
        <p className="text-sm text-emerald-700">{state.message}</p>
      )}
    </form>
  );
}
