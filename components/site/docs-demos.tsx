"use client";

import { useState } from "react";
import { Avatar, type AvatarState } from "@persona/avatars";
import { ChapterRail } from "@/components/chapter-rail";
import { FitTitle } from "@/components/fit-title";
import { HangingFootnote } from "@/components/hanging-footnote";
import type { MarkState } from "@persona/avatars/mark";
import BrandMark from "./brand-mark";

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
  return <HangingFootnote note={note} cardStyle={{ background: "var(--surface-2)", color: "var(--ink)", border: "1px solid var(--line)" }}>{children}</HangingFootnote>;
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

const REPLIES: MarkState[] = ["idle", "thinking", "talking", "happy", "loading"];

export function MarkDemo() {
  const [state, setState] = useState<MarkState>("idle");
  return (
    <div className="demo">
      <BrandMark size={128} state={state} motion="always" interactive />
      <div className="demo-buttons" role="group" aria-label="Mark state">
        {REPLIES.map((s) => <button key={s} type="button" className="ghost" aria-pressed={state === s} onClick={() => setState(s)}>{s}</button>)}
      </div>
    </div>
  );
}
