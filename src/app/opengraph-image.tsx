import { ImageResponse } from "next/og";

import { brand } from "@/config/brand";
import { BrandMark, ogFonts } from "@/lib/og/brand-mark";

export const alt = `${brand.name} — ${brand.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 96px",
        background: brand.colors.primary,
        backgroundImage:
          "radial-gradient(circle at 85% 20%, rgba(245,181,36,0.28), transparent 45%), radial-gradient(circle at 10% 100%, rgba(255,255,255,0.08), transparent 50%)",
        color: "#FFFFFF",
        fontFamily: "Space Grotesk",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
        <BrandMark size={128} inverted />
        <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -3 }}>
          {brand.name}
        </div>
      </div>
      <div
        style={{
          marginTop: 40,
          fontSize: 48,
          fontWeight: 600,
          color: "rgba(255,255,255,0.92)",
        }}
      >
        {brand.tagline}
      </div>
      <div
        style={{
          marginTop: 20,
          fontSize: 28,
          fontWeight: 600,
          color: "#C7D0E8",
        }}
      >
        For 1st & 2nd year university students in Sri Lanka
      </div>
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
