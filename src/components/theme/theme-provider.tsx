"use client";

import { ThemeProvider as NextThemes } from "next-themes";

/** System / light / dark, stored in localStorage ("modulo:theme"); `.dark` on <html>. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="modulo:theme"
    >
      {children}
    </NextThemes>
  );
}
