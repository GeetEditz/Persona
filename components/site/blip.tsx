"use client";

import { useEffect, useRef, useState } from "react";
import Avatar, { buildBlipStylesheet, type BlipId, type BlipState } from "persona-avatars/blips";
import "./blip.css";

// One copy for every Blip on the page, after styles.css.
const BLIP_CSS = buildBlipStylesheet();

/** One Blip from the package. A click also shows its working animation for a moment; `still` ones ignore it. */
export function Blip({ id, state = "idle", still = false }: { id: BlipId; state?: BlipState; still?: boolean }) {
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const work = () => {
    window.clearTimeout(timer.current);
    setBusy(true);
    timer.current = window.setTimeout(() => setBusy(false), 2000);
  };
  return (
    <span className="blip">
      <style href="persona-blips" precedence="default">{BLIP_CSS}</style>
      <Avatar avatar={`blips/${id}`} state={busy ? "working" : state} size="100%" embedStyles={false} flat={false} interactive={!still} onClick={still ? undefined : work} />
    </span>
  );
}
