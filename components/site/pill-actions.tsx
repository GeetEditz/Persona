"use client";

// Joined "Docs" + install control. Adapted from Winkfold (MIT, see NOTICE).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { playCopySound } from "@/lib/sound";
import { COPIED_EVENT, INSTALL_COMMAND, PACKAGE_NAME } from "@/lib/site";

export default function PillActions() {
  const [hover, setHover] = useState<"docs" | "command" | null>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const reset = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(reset.current), []);

  const copy = async () => {
    let result: "copied" | "error" = "copied";
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
    } catch {
      result = "error";
    }
    setStatus(result);
    if (result === "copied") {
      playCopySound();
      dispatchEvent(new Event(COPIED_EVENT));
    }
    window.clearTimeout(reset.current);
    reset.current = window.setTimeout(() => setStatus("idle"), 1800);
  };

  return (
    <nav className="goo" aria-label="Get started" data-hover={hover ?? undefined} data-status={status}>
      <Link href="/docs" className="goo-docs" onPointerEnter={() => setHover("docs")} onPointerLeave={() => setHover(null)}>
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="2.75" y="2.75" width="4.5" height="4.5" rx="1" />
          <rect x="10.75" y="2.75" width="4.5" height="4.5" rx="1" />
          <rect x="2.75" y="10.75" width="4.5" height="4.5" rx="1" />
          <rect x="10.75" y="10.75" width="4.5" height="4.5" rx="1" />
        </svg>
        Docs
      </Link>

      <svg className="goo-bridge" viewBox="0 0 32 44" width="32" height="44" aria-hidden="true">
        <defs>
          <linearGradient id="goo-fill" x1="0" x2="1" y1="0" y2="0">
            <stop offset="28%" className="goo-stop-left" />
            <stop offset="72%" className="goo-stop-right" />
          </linearGradient>
        </defs>
        <path d="M 2.98 5.88 A 19.14 19.14 0 0 0 29.02 5.88 L 29.02 38.12 A 19.14 19.14 0 0 0 2.98 38.12 Z" fill="url(#goo-fill)" />
      </svg>

      <button type="button" className="goo-command" onClick={copy} onPointerEnter={() => setHover("command")} onPointerLeave={() => setHover(null)} aria-label={`Copy: ${INSTALL_COMMAND}`}>
        <code><b>npm i</b> <span>{PACKAGE_NAME}</span></code>
        <span className="goo-badge" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {status === "copied" ? (
              <path d="M3 8.500l3.200 3L13 4.500" />
            ) : (
              <>
                <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
                <path d="M10.500 3.500A1.500 1.500 0 0 0 9 2.500H4.500a2 2 0 0 0-2 2V9a1.500 1.500 0 0 0 1 1.400" />
              </>
            )}
          </svg>
        </span>
      </button>
      <span className="goo-status" role="status">{status === "copied" ? "Copied" : status === "error" ? "Copy blocked by the browser" : ""}</span>
    </nav>
  );
}
