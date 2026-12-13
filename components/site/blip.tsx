"use client";

import { useEffect, useRef, useState } from "react";
import Avatar, { type BlipId, type BlipState } from "persona-avatars/blips";
import "./blip.css";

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
      <Avatar avatar={`blips/${id}`} state={busy ? "working" : state} size="100%" interactive={!still} onClick={still ? undefined : work} />
    </span>
  );
}
