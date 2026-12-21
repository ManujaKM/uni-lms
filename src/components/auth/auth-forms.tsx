"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";

import {
  Field,
  FormAlert,
  SelectField,
  SubmitButton,
} from "@/components/auth/form-parts";
import {
  completeProfile,
  requestPasswordReset,
  signIn,
  signUp,
  updatePassword,
  updateProfile,
  type FormState,
} from "@/lib/auth/actions";
import { UNIVERSITIES } from "@/lib/auth/constants";

const initial: FormState = {};

/**
 * After the sign-in state changes, load the next page fresh (full navigation)
 * so the client router never reuses pages cached for the previous state.
 */
function useHardRedirect(to?: string) {
  useEffect(() => {
    if (to) window.location.replace(to);
  }, [to]);
}

export function LoginForm({
  next,
  error,
  message,
}: {
  next?: string;
  error?: string;
  message?: string;
}) {
  const [state, action] = useActionState(signIn, initial);
  useHardRedirect(state.redirectTo);
  const fe = state.fieldErrors;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert
        error={state.error ?? (state === initial ? error : undefined)}
        message={state === initial ? message : undefined}
      />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.values?.email}
        errors={fe?.email}
      />
      <div className="grid gap-2">
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          errors={fe?.password}
        />
        <Link
          href="/forgot-password"
          className="-my-2 inline-flex min-h-11 items-center justify-self-end text-sm text-muted-foreground underline-offset-4 hover:text-ink hover:underline"
        >
          Forgot password?
        </Link>
      </div>
      <SubmitButton pendingText="Logging in…">Log in</SubmitButton>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useActionState(signUp, initial);
  useHardRedirect(state.redirectTo);
  const fe = state.fieldErrors;
  const v = state.values;

  if (state.message) return <FormAlert message={state.message} />;

  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert error={state.error} />
      <Field
        label="Full name"
        name="fullName"
        autoComplete="name"
        required
        defaultValue={v?.fullName}
        errors={fe?.fullName}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={v?.email}
        errors={fe?.email}
      />
      <Field
        label="Mobile number"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="07X XXX XXXX"
        required
        defaultValue={v?.phone}
        errors={fe?.phone}
      />
      <SelectField
        label="University"
        name="university"
        options={UNIVERSITIES}
        placeholder="Select your university"
        defaultValue={v?.university}
        errors={fe?.university}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 8 characters."
        errors={fe?.password}
      />
      <SubmitButton pendingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm({ error }: { error?: string }) {
  const [state, action] = useActionState(requestPasswordReset, initial);

  if (state.message) return <FormAlert message={state.message} />;

  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert
        error={state.error ?? (state === initial ? error : undefined)}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
      />
      <SubmitButton pendingText="Sending…">Send reset link</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePassword, initial);
  const fe = state.fieldErrors;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert error={state.error} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 8 characters."
        errors={fe?.password}
      />
      <Field
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        errors={fe?.confirmPassword}
      />
      <SubmitButton pendingText="Saving…">Update password</SubmitButton>
    </form>
  );
}

export function ProfileForm({
  defaults,
}: {
  defaults: { fullName?: string; phone?: string; university?: string };
}) {
  const [state, action] = useActionState(updateProfile, initial);
  const fe = state.fieldErrors;
  const v = state.values ?? defaults;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert error={state.error} message={state.message} />
      <Field
        label="Full name"
        name="fullName"
        autoComplete="name"
        required
        defaultValue={v.fullName}
        errors={fe?.fullName}
      />
      <Field
        label="Mobile number"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="07X XXX XXXX"
        required
        defaultValue={v.phone}
        hint="We use it to contact you about payments and classes."
        errors={fe?.phone}
      />
      <SelectField
        label="University"
        name="university"
        options={UNIVERSITIES}
        placeholder="Select your university"
        defaultValue={v.university}
        errors={fe?.university}
      />
      <div className="sm:max-w-xs">
        <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
      </div>
    </form>
  );
}

export function CompleteProfileForm({
  defaults,
  next,
}: {
  defaults: { fullName?: string; phone?: string; university?: string };
  /** Where to go afterwards (already checked with safeNext). */
  next?: string;
}) {
  const [state, action] = useActionState(completeProfile, initial);
  const fe = state.fieldErrors;
  const v = state.values ?? defaults;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormAlert error={state.error} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field
        label="Full name"
        name="fullName"
        autoComplete="name"
        required
        defaultValue={v.fullName}
        errors={fe?.fullName}
      />
      <Field
        label="Mobile number"
        name="phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="07X XXX XXXX"
        required
        defaultValue={v.phone}
        errors={fe?.phone}
      />
      <SelectField
        label="University"
        name="university"
        options={UNIVERSITIES}
        placeholder="Select your university"
        defaultValue={v.university}
        errors={fe?.university}
      />
      <SubmitButton pendingText="Saving…">Continue</SubmitButton>
    </form>
  );
}
