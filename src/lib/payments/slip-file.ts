import "server-only";

import { SLIP_MAX_BYTES, SLIP_TYPES, type SlipMimeType } from "./constants";

/** Works out the real file type from its first bytes (never trust the name). */
function sniff(bytes: Uint8Array): SlipMimeType | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))
    return "image/png";
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return "application/pdf"; // %PDF-
  return null;
}

export type CheckedSlip = {
  body: Uint8Array;
  contentType: SlipMimeType;
  extension: (typeof SLIP_TYPES)[SlipMimeType];
};

/** Validates an uploaded slip. Returns the file or a message for the student. */
export async function checkSlipFile(
  value: FormDataEntryValue | null,
): Promise<{ ok: true; file: CheckedSlip } | { ok: false; error: string }> {
  if (!(value instanceof File) || value.size === 0) {
    return { ok: false, error: "Add a photo or PDF of your deposit slip." };
  }
  if (value.size > SLIP_MAX_BYTES) {
    return { ok: false, error: "The file must be 5 MB or smaller." };
  }
  const body = new Uint8Array(await value.arrayBuffer());
  const contentType = sniff(body);
  if (!contentType) {
    return { ok: false, error: "Upload a JPG, PNG or PDF file." };
  }
  return {
    ok: true,
    file: { body, contentType, extension: SLIP_TYPES[contentType] },
  };
}
