"use client";

import type { ReactNode } from "react";
import { useCopy } from "./toaster";

const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|\b(import|from|export|default|function|return|const|await|type|npm|npx|install)\b|(<\/?[A-Za-z][\w.-]*|\/?>)|(\b[A-Za-z_][\w-]*(?==))|\b(\d+(?:\.\d+)?)\b/g;
const CLASSES = ["tk-c", "tk-s", "tk-k", "tk-t", "tk-a", "tk-n"];

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const group = match.slice(1).findIndex((value) => value !== undefined);
    out.push(code.slice(last, match.index), <span key={match.index} className={CLASSES[group]}>{match[0]}</span>);
    last = match.index + match[0].length;
  }
  out.push(code.slice(last));
  return out;
}

export default function CodeBlock({ code, lang = "TSX" }: { code: string; lang?: string }) {
  const copy = useCopy();
  return (
    <div className="code">
      <div className="code-head">
        <span>{lang}</span>
        <button type="button" className="ghost" onClick={() => copy(code, `${lang} snippet`)}>Copy</button>
      </div>
      <pre tabIndex={0}><code>{highlight(code)}</code></pre>
    </div>
  );
}
