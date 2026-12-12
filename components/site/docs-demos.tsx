"use client";

import { useState } from "react";
import { Avatar, type AvatarState } from "@persona/avatars";
import { ChapterRail } from "@/components/chapter-rail";
import { FitTitle } from "@/components/fit-title";
import { HangingFootnote } from "@/components/hanging-footnote";

const STATES: AvatarState[] = ["idle", "talking", "thinking", "listening", "happy"];

export function DocsTitle({ text }: { text: string }) {
  return (
    <div className="page-title">
      <FitTitle text={text} stretch={0.3} squash={1} fontWeight={800} letterSpacing={-0.04} />
    </div>
  );
}

export function DocsRail() {
  return <ChapterRail minWidth={1240} sizeLarge={28} sizeSmall={12} sizeColumn={15} right={72} rulerWidth={44} fontWeight={800} backdrop={false} uppercase={false} />;
}

export function Note({ children, note }: { children: string; note: string }) {
  return <HangingFootnote note={note} cardStyle={{ background: "#16171b", color: "#f2f2f0", border: "1px solid rgb(242 242 240 / 0.14)" }}>{children}</HangingFootnote>;
}

export function StateDemo() {
  const [state, setState] = useState<AvatarState>("idle");
  return (
    <div className="demo">
      <Avatar avatar="executive/amara" size={128} state={state} motion="always" interactive />
      <div className="demo-buttons" role="group" aria-label="State">
        {STATES.map((s) => <button key={s} type="button" className="ghost" aria-pressed={state === s} onClick={() => setState(s)}>{s}</button>)}
      </div>
    </div>
  );
}
