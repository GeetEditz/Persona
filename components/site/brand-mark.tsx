"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { PersonaMark, type PersonaMarkProps } from "@persona/avatars/mark";

const subscribe = () => () => {};

/** The mark in the visitor's theme. Its styles come from styles.css, loaded by the layout. */
export default function BrandMark(props: PersonaMarkProps) {
  const { resolvedTheme } = useTheme();
  // The server cannot know the theme, so the first render is always dark.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return <PersonaMark embedStyles={false} theme={mounted && resolvedTheme === "light" ? "light" : "dark"} {...props} />;
}
