import { ImageResponse } from "next/og";

import { brand } from "@/config/brand";
import { BrandMark, ogFonts } from "@/lib/og/brand-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS adds its own rounded corners, so fill the square with the brand colour.
export default async function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: brand.colors.primary,
      }}
    >
      <BrandMark size={180} />
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
