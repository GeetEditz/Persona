"use client";

import { useEffect, useSyncExternalStore } from "react";
import { SmoothCursor } from "@/components/ui/smooth-cursor";

const QUERIES = ["(any-hover: hover) and (any-pointer: fine)", "(prefers-reduced-motion: no-preference)"];
const subscribe = (change: () => void) => {
  const lists = QUERIES.map((query) => matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", change));
  return () => lists.forEach((list) => list.removeEventListener("change", change));
};
const allowed = () => QUERIES.every((query) => matchMedia(query).matches);

/** Magic UI's smooth cursor, only for mouse users who have not asked for less motion. */
export default function Cursor() {
  const active = useSyncExternalStore(subscribe, allowed, () => false);

  // The native cursor is hidden only after the pointer has moved, so there is never no cursor at all.
  useEffect(() => {
    if (!active) return;
    const hide = () => (document.documentElement.dataset.smoothCursor = "");
    addEventListener("pointermove", hide, { once: true });
    return () => {
      removeEventListener("pointermove", hide);
      delete document.documentElement.dataset.smoothCursor;
    };
  }, [active]);

  return active ? <SmoothCursor /> : null;
}
