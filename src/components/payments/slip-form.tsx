"use client";

import {
  CameraIcon,
  CheckCircle2Icon,
  FileTextIcon,
  Loader2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  Field,
  FieldError,
  FormAlert,
  SubmitButton,
} from "@/components/auth/form-parts";
import { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitSlip, type SlipFormState } from "@/lib/payments/actions";
import {
  DEPOSIT_METHODS,
  SLIP_ACCEPT,
  SLIP_MAX_BYTES,
  SLIP_TYPES,
} from "@/lib/payments/constants";
import { cn } from "@/lib/utils";

/** Photos bigger than this are shrunk in the browser (saves mobile data). */
const SHRINK_ABOVE_BYTES = 1.5 * 1024 * 1024;

async function shrinkImage(file: File, maxSide = 2000, quality = 0.82) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.fillStyle = "#fff"; // transparent PNGs would turn black as JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
  if (!blob || blob.size >= file.size) return file;
  const name = `${file.name.replace(/\.[^.]+$/, "") || "slip"}.jpg`;
  return new File([blob], name, { type: "image/jpeg" });
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function SlipForm({
  courseId,
  today,
  expectedAmount,
}: {
  courseId: string;
  /** Today in Sri Lanka (YYYY-MM-DD), from the server. */
  today: string;
  expectedAmount: number;
}) {
  const [state, formAction] = useActionState<SlipFormState, FormData>(
    submitSlip,
    {},
  );
  const fe = state.fieldErrors;
  const v = state.values;

  // Errors also show as a toast (the inline alert stays for screen readers).
  useEffect(() => {
    if (state.error) toast.error(state.error);
    else if (state.fieldErrors)
      toast.error("Please check the highlighted fields.");
  }, [state]);

  // The file lives in state (not the input) so it survives a failed submit,
  // when React resets the form. It is added to the form data on submit.
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [method, setMethod] = useState(v?.depositMethod ?? "");

  // Thumbnail for photos. The blob URL is freed when replaced or on unmount.
  const previewRef = useRef<string | null>(null);
  function choose(next: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current =
      next && next.type.startsWith("image/") ? URL.createObjectURL(next) : null;
    setPreview(previewRef.current);
    setFile(next);
  }
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const [dragging, setDragging] = useState(false);

  function pick(input: HTMLInputElement) {
    const chosen = input.files?.[0];
    input.value = ""; // so choosing the same file again still fires change
    if (chosen) void accept(chosen);
  }

  async function accept(chosen: File) {
    setFileError(null);

    const known =
      chosen.type in SLIP_TYPES || /\.(jpe?g|png|pdf)$/i.test(chosen.name);
    if (!known) {
      setFileError("Choose a JPG, PNG or PDF file.");
      return;
    }
    let out = chosen;
    if (chosen.type.startsWith("image/") && chosen.size > SHRINK_ABOVE_BYTES) {
      setPreparing(true);
      out = await shrinkImage(chosen).catch(() => chosen);
      setPreparing(false);
    }
    if (out.size > SLIP_MAX_BYTES) {
      setFileError(
        "The file must be 5 MB or smaller. Take a new photo or choose a smaller file.",
      );
      return;
    }
    choose(out);
  }

  const slipError = fileError ?? fe?.slip?.[0];

  return (
    <form
      action={(formData) => {
        if (file) formData.set("slip", file, file.name);
        formAction(formData);
      }}
      onSubmit={(e) => {
        if (!file) {
          e.preventDefault();
          setFileError("Add a photo or PDF of your deposit slip.");
          document.getElementById("slip-picker")?.scrollIntoView({
            block: "center",
          });
        }
      }}
      className="grid gap-6"
      noValidate
    >
      <FormAlert error={state.error} />
      <input type="hidden" name="courseId" value={courseId} />

      {/* Slip file */}
      <div className="grid gap-2" id="slip-picker">
        <Label id="slip-label">Deposit slip</Label>
        {file ? (
          <div className="flex items-center gap-4 rounded-card border border-primary/30 bg-primary-soft/60 p-4">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob preview
              <img
                src={preview}
                alt="Your slip"
                className="size-16 shrink-0 rounded-lg border bg-surface object-cover"
              />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-lg border bg-surface">
                <FileTextIcon className="size-6 text-primary" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-medium"
                data-testid="slip-name"
              >
                {file.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatSize(file.size)}
              </p>
              <span className="mt-1 flex items-center gap-1 text-sm font-medium text-success">
                <CheckCircle2Icon aria-hidden className="size-3.5" /> Ready to
                submit
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label="Remove file"
              onClick={() => choose(null)}
            >
              <XIcon />
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-4 rounded-card border-2 border-dashed bg-surface p-6 transition-colors sm:grid-cols-2 sm:p-6",
              dragging && "border-primary bg-primary-soft",
              slipError && !dragging && "border-danger/60",
            )}
            aria-labelledby="slip-label"
            role="group"
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
              setDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                setDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) void accept(dropped);
            }}
          >
            <div className="hidden flex-col items-center gap-2 text-center sm:col-span-2 pointer-fine:flex">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                <UploadIcon aria-hidden className="size-5" />
              </span>
              <p className="font-medium text-foreground">
                {dragging ? "Drop your slip here" : "Drag your slip here"}
              </p>
              <p className="text-sm text-muted-foreground">or</p>
            </div>
            {/* Phones: opens the camera straight away. */}
            <label
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-11 cursor-pointer text-base has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50 pointer-fine:hidden",
              )}
            >
              <CameraIcon />
              Take a photo
              <input
                type="file"
                accept="image/jpeg,image/png"
                capture="environment"
                className="sr-only"
                onChange={(e) => pick(e.currentTarget)}
              />
            </label>
            <label
              className={cn(
                buttonVariants({ variant: "secondary" }),
                "h-11 cursor-pointer text-base has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50 pointer-fine:col-span-2 pointer-fine:justify-self-center pointer-fine:px-6",
              )}
            >
              <UploadIcon />
              Choose a file
              <input
                id="slip-file"
                type="file"
                accept={SLIP_ACCEPT}
                className="sr-only"
                aria-describedby="slip-hint"
                onChange={(e) => pick(e.currentTarget)}
              />
            </label>
            <p
              id="slip-hint"
              className="text-center text-sm text-muted-foreground sm:col-span-2"
            >
              {preparing ? (
                <span className="inline-flex items-center gap-1">
                  <Loader2Icon className="size-3 animate-spin" /> Preparing
                  photo…
                </span>
              ) : (
                "JPG, PNG or PDF, up to 5 MB. Make sure the reference and amount are readable."
              )}
            </p>
          </div>
        )}
        <FieldError
          id="slip-error"
          errors={slipError ? [slipError] : undefined}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          label="Deposit date"
          name="depositDate"
          type="date"
          max={today}
          required
          defaultValue={v?.depositDate ?? today}
          hint="The date on the slip."
          errors={fe?.depositDate}
        />
        <Field
          label="Amount deposited (LKR)"
          name="depositedAmount"
          inputMode="numeric"
          autoComplete="off"
          placeholder={String(expectedAmount)}
          required
          defaultValue={v?.depositedAmount}
          hint="The amount printed on the slip."
          errors={fe?.depositedAmount}
        />
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">How did you pay?</legend>
        {/* Submitted from state: survives the form reset after an error. */}
        <input type="hidden" name="depositMethod" value={method} />
        <div className="grid gap-2 sm:grid-cols-3">
          {DEPOSIT_METHODS.map((m) => (
            <label
              key={m.value}
              className={cn(
                "flex min-h-14 cursor-pointer items-center gap-4 rounded-lg border bg-surface p-4 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                method === m.value
                  ? "border-primary bg-primary-soft"
                  : "hover:border-primary/40",
              )}
            >
              <input
                type="radio"
                name="depositMethodChoice"
                value={m.value}
                checked={method === m.value}
                onChange={() => setMethod(m.value)}
                className="size-4 shrink-0 accent-primary"
              />
              <span className="grid">
                <span className="font-medium">{m.label}</span>
                <span className="text-sm text-muted-foreground">{m.hint}</span>
              </span>
            </label>
          ))}
        </div>
        <FieldError id="depositMethod-error" errors={fe?.depositMethod} />
      </fieldset>

      <div className="grid gap-2">
        <Label htmlFor="note">
          Note{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="note"
          name="note"
          rows={3}
          maxLength={500}
          defaultValue={v?.note ?? ""}
          placeholder="e.g. Paid from my father's account"
          className="text-base md:text-sm"
          aria-invalid={fe?.note ? true : undefined}
        />
        <FieldError id="note-error" errors={fe?.note} />
      </div>

      <SubmitButton pendingText="Uploading slip…">Submit slip</SubmitButton>
    </form>
  );
}
