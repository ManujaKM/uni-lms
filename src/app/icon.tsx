import { ImageResponse } from "next/og";

import { BrandMark, ogFonts } from "@/lib/og/brand-mark";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  return new ImageResponse(<BrandMark size={64} />, {
    ...size,
    fonts: await ogFonts(),
  });
}
