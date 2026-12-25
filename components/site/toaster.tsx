"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { NotificationStack, type Notice } from "@/components/notification-stack";
import { playCopySound } from "@/lib/sound";
import { SITE_NAME } from "@/lib/site";
import { useTheme } from "next-themes";

const ToastContext = createContext<(title: string, message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export default function Toaster({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Notice[]>([]);
  const next = useRef(0);
  const theme = useTheme().resolvedTheme === "light" ? "light" : "dark";
  const dismiss = useCallback((id: Notice["id"]) => setItems((all) => all.filter((n) => n.id !== id)), []);
  const toast = useCallback((title: string, message: string) => {
    const id = ++next.current;
    setItems((all) => [{ id, app: SITE_NAME, title, message, at: Date.now(), color: "#2f6f4f" }, ...all].slice(0, 3));
    window.setTimeout(() => dismiss(id), 3500);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toasts" role="status">
        {items.length > 0 && <NotificationStack items={items} theme={theme} width={320} title="Activity" onDismiss={dismiss} onClear={() => setItems([])} />}
      </div>
    </ToastContext.Provider>
  );
}

/** Copy text and report what happened. */
export function useCopy() {
  const toast = useToast();
  return useCallback(async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      playCopySound();
      toast("Copied", what);
    } catch {
      toast("Copy failed", "Your browser blocked clipboard access.");
    }
  }, [toast]);
}
