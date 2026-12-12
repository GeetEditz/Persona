"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { BRAND } from "../brand.js";

/** Restarts the click reaction (nod for portraits, wink for the mark) by toggling one attribute. */
export function usePop(ref: RefObject<SVGSVGElement | null>) {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const flag = `data-${BRAND.prefix}-pop`;
    window.clearTimeout(timer.current);
    el.removeAttribute(flag);
    void el.getBoundingClientRect();
    el.setAttribute(flag, "");
    timer.current = window.setTimeout(() => el.removeAttribute(flag), 650);
  }, [ref]);
}
