import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { brand } from "@/config/brand";

/** Space Grotesk for generated images (next/og can't use next/font). */
export async function ogFonts() {
  const [bold, semibold] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-Bold.woff")),
    readFile(join(process.cwd(), "assets/fonts/SpaceGrotesk-SemiBold.woff")),
  ]);
  return [
    {
      name: "Space Grotesk",
      data: bold,
      weight: 700 as const,
      style: "normal" as const,
    },
    {
      name: "Space Grotesk",
      data: semibold,
      weight: 600 as const,
      style: "normal" as const,
    },
  ];
}

/** The logo mark for ImageResponse, `size` px square. */
export function BrandMark({
  size,
  inverted = false,
}: {
  size: number;
  inverted?: boolean;
}) {
  const u = size / 40; // the mark is drawn on a 40-unit grid
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 11 * u,
        background: inverted ? "#FFFFFF" : brand.colors.primary,
        position: "relative",
        display: "flex",
        fontFamily: "Space Grotesk",
        fontWeight: 700,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 37 * u,
          top: 4.5 * u,
          display: "flex",
          justifyContent: "center",
          fontSize: 23 * u,
          lineHeight: 1,
          color: inverted ? brand.colors.primary : "#FFFFFF",
        }}
      >
        M
      </div>
      <div
        style={{
          position: "absolute",
          right: 3 * u,
          top: 4 * u,
          fontSize: 10.5 * u,
          lineHeight: 1,
          color: inverted ? "#93A5F8" : "#B7C4FF",
        }}
      >
        %
      </div>
    </div>
  );
}
