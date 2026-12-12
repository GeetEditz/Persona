"use client";

import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
const KEY = "persona-theme";
const PAPER = { dark: "#000000", light: "#ffffff" };

/** Dark unless the visitor chose light before. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const current = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", PAPER[theme]);
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
  listeners.forEach((listener) => listener());
}

export const useTheme = () => useSyncExternalStore(subscribe, current, () => "dark" as Theme);
