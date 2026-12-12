"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { BRAND } from "../brand.js";

const injected = new Set<string>();
let sheet: HTMLStyleElement | null = null;

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** False during SSR and hydration, so server markup carries its own <style> until the shared one exists. */
export const useHydrated = () => useSyncExternalStore(subscribe, onClient, onServer);

export function useSharedStyle(enabled: boolean, key: string, css: string, nonce?: string): void {
  useIsomorphicLayoutEffect(() => {
    if (!enabled || !css) return;
    if (!sheet?.isConnected) {
      sheet = document.createElement("style");
      sheet.id = `${BRAND.prefix}-avatar-styles`;
      if (nonce) sheet.nonce = nonce;
      document.head.appendChild(sheet);
      injected.clear();
    }
    if (injected.has(key)) return;
    injected.add(key);
    sheet.appendChild(document.createTextNode(css));
  }, [enabled, key, css, nonce]);
}
