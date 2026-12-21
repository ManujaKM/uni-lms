"use client";

import { Loader2Icon } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import type { AdminFormState } from "@/lib/admin/actions";

type Action = (
  prev: AdminFormState,
  formData: FormData,
) => Promise<AdminFormState>;

/**
 * A one-button form that calls a server action with hidden fields, e.g.
 * publish, delete, move up/down. Shows the action's error inline and can ask
 * for confirmation first.
 */
export function ActionButton({
  action,
  fields,
  children,
  confirm,
  variant = "outline",
  size = "sm",
  label,
  className,
}: {
  action: Action;
  fields: Record<string, string>;
  children: React.ReactNode;
  confirm?: string;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
  /** Accessible name for icon-only buttons. */
  label?: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline-flex flex-col items-end"
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Button
        type="submit"
        variant={variant}
        size={size}
        disabled={pending}
        aria-label={label}
        title={label}
        className={className}
      >
        {pending ? <Loader2Icon className="animate-spin" /> : children}
      </Button>
      {state.error && (
        <p
          role="alert"
          className="mt-1 max-w-64 text-right text-xs text-destructive"
        >
          {state.error}
        </p>
      )}
    </form>
  );
}
