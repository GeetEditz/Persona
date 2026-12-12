"use client";

import { useEffect, type ReactNode } from "react";
import { ThemeProvider as NextThemes, useTheme } from "next-themes";

function ThemeColor() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolvedTheme === "light" ? "#ffffff" : "#000000");
  }, [resolvedTheme]);
  return null;
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemes
      attribute="data-theme"
      defaultTheme="dark"
      enableSystem={false}
      storageKey="persona-theme"
      disableTransitionOnChange
      // React 19 warns about script tags it renders on the client; the server copy still runs before paint.
      scriptProps={typeof window === "undefined" ? undefined : { type: "text/plain" }}
    >
      <ThemeColor />
      {children}
    </NextThemes>
  );
}
