/*
 * Payment constants shared by server and client code (no secrets here).
 */
import type { DepositMethod, PaymentStatus } from "@/types";

/** Course access after approval. The real value lives in approve_payment(). */
export const ACCESS_MONTHS = 6;

export const SLIP_MAX_BYTES = 5 * 1024 * 1024;

/** Accepted slip files: detected from the file's bytes on the server. */
export const SLIP_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
} as const;
export type SlipMimeType = keyof typeof SLIP_TYPES;

export const SLIP_ACCEPT =
  ".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf";

export const DEPOSIT_METHOD_VALUES = [
  "cash_deposit",
  "online_transfer",
  "cdm",
] as const satisfies readonly DepositMethod[];

export const DEPOSIT_METHODS: readonly {
  value: DepositMethod;
  label: string;
  hint: string;
}[] = [
  {
    value: "cash_deposit",
    label: "Cash deposit",
    hint: "At a bank branch counter",
  },
  {
    value: "online_transfer",
    label: "Online transfer",
    hint: "Internet or mobile banking",
  },
  { value: "cdm", label: "CDM", hint: "Cash deposit machine" },
];

export const DEPOSIT_METHOD_LABEL = Object.fromEntries(
  DEPOSIT_METHODS.map((m) => [m.value, m.label]),
) as Record<DepositMethod, string>;

/** Reasons an admin can pick when rejecting a slip. Shown to the student. */
export const REJECT_REASONS = [
  "The slip is not clear. Please upload a clearer photo.",
  "The amount does not match the course fee.",
  "We could not find this deposit in our bank account.",
  "The reference code is missing on the slip.",
] as const;

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: "Waiting for review",
  approved: "Approved",
  rejected: "Rejected",
};

export const PAYMENT_STATUS_FILTERS = [
  "pending",
  "approved",
  "rejected",
  "all",
] as const;
export type PaymentStatusFilter = (typeof PAYMENT_STATUS_FILTERS)[number];
