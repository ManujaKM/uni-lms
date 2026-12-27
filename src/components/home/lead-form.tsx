"use client";

import { Download, MessageCircle } from "lucide-react";
import { useActionState } from "react";

import {
  Field,
  FieldError,
  FormAlert,
  SelectField,
  SubmitButton,
} from "@/components/auth/form-parts";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { submitLead } from "@/lib/leads/actions";
import type { LeadFormState } from "@/lib/leads/validation";

export function LeadForm({
  universities,
}: {
  universities: readonly string[];
}) {
  const [state, action] = useActionState<LeadFormState, FormData>(
    submitLead,
    {},
  );

  if (state.done) {
    return (
      <div role="status" className="flex h-full flex-col justify-center gap-4">
        <p className="font-heading text-h3 font-semibold text-foreground">
          Thanks! Your practice set is ready.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row">
          <a
            href={state.done.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}
          >
            <Download aria-hidden />
            Download the PDF
          </a>
          <a
            href={state.done.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            <MessageCircle aria-hidden />
            Join our WhatsApp channel
          </a>
        </div>
      </div>
    );
  }

  const fe = state.fieldErrors;
  const v = state.values;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert error={state.error} />
      <Field
        label="Your name"
        name="name"
        autoComplete="name"
        required
        maxLength={100}
        defaultValue={v?.name}
        errors={fe?.name}
      />
      <Field
        label="WhatsApp number"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        placeholder="077 123 4567"
        defaultValue={v?.phone}
        errors={fe?.phone}
      />
      <SelectField
        label="University"
        name="university"
        options={universities}
        placeholder="Choose your university"
        defaultValue={v?.university}
        errors={fe?.university}
      />
      <Field
        label="Email (optional)"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={254}
        defaultValue={v?.email}
        errors={fe?.email}
      />
      {/* Honeypot for bots: hidden from people and screen readers. */}
      <div
        aria-hidden
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="lead-website">Website</label>
        <input
          id="lead-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="grid gap-2">
        <div className="flex items-start gap-4">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            defaultChecked={v?.consent === "on"}
            aria-invalid={fe?.consent ? true : undefined}
            aria-describedby={fe?.consent ? "consent-error" : undefined}
            className="mt-1 size-5 shrink-0 accent-primary"
          />
          <label htmlFor="consent" className="text-sm text-foreground">
            Send me the practice set and contact me on WhatsApp about courses. I
            can ask you to stop at any time.
          </label>
        </div>
        <FieldError id="consent-error" errors={fe?.consent} />
      </div>
      <SubmitButton pendingText="Sending…">
        Get the free practice set
      </SubmitButton>
    </form>
  );
}
