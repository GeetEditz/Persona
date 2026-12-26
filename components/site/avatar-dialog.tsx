"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { REPO_URL, SITE_URL } from "@/lib/site";
import CodeBlock from "./code-block";
import { useCopy } from "./toaster";
import "./avatar-dialog.css";

export interface DialogItem {
  id: string;
  name: string;
  /** A line about it, shown under the name. */
  note?: string;
  /** Its main colour, shown as a hex code. */
  colour?: string;
}

/** What the dialog needs to know about a pack. */
export interface DialogPack {
  /** Used in the address: #moods-spark. */
  key: string;
  title: string;
  /** The page the pack lives on, such as "/moods". */
  page: string;
  items: readonly DialogItem[];
  /** The value for the avatar prop, such as "moods/spark". */
  value: (id: string) => string;
  importPath: string;
  corePath: string;
  renderFn: string;
  /** Extra props, written as JSX, such as ` badge={false}`. */
  jsx?: string;
  /** Extra query for the image address, such as `&badge=false`. */
  query?: string;
  /** The live, moving picture. */
  render: (id: string, size: number) => ReactNode;
}

const SIZES = [16, 24, 32, 48] as const;
const TABS = ["React", "RSC", "HTML", "JS", "URL"] as const;
type Tab = (typeof TABS)[number];

const hashFor = (pack: DialogPack, id: string) => `#${pack.key}-${id}`;

/** Keeps the open face in the address, so a link opens it, and a refresh keeps it. */
export function useDialogHash(pack: DialogPack) {
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      const match = location.hash.match(new RegExp(`^#${pack.key}-(.+)$`));
      setOpen(match && pack.items.some((item) => item.id === match[1]) ? match[1] : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pack]);
  const change = useCallback((id: string | null) => {
    setOpen(id);
    const next = id ? hashFor(pack, id) : location.pathname + location.search;
    history.replaceState(null, "", next);
  }, [pack]);
  return [open, change] as const;
}

export default function AvatarDialog({ pack, openId, onChange }: { pack: DialogPack; openId: string | null; onChange: (id: string | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const copy = useCopy();
  const [size, setSize] = useState<(typeof SIZES)[number]>(48);
  const [tab, setTab] = useState<Tab>("React");
  const [replay, setReplay] = useState(0);
  const [details, setDetails] = useState(false);
  const index = pack.items.findIndex((item) => item.id === openId);
  const item = pack.items[index];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (item && !dialog.open) {
      dialog.showModal();
      dialog.focus({ preventScroll: true });
    }
    if (!item && dialog.open) dialog.close();
  }, [item]);

  const go = useCallback((step: number) => {
    const next = pack.items[(index + step + pack.items.length) % pack.items.length];
    setReplay((n) => n + 1);
    onChange(next.id);
  }, [index, onChange, pack.items]);

  useEffect(() => {
    if (!item) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, go]);

  if (!item) return <dialog ref={ref} className="pdlg" aria-label={pack.title} onClose={() => onChange(null)} />;

  const value = pack.value(item.id);
  const api = `${SITE_URL}/api/avatar?avatar=${value}&size=256${pack.query ?? ""}`;
  const base = `/api/avatar?avatar=${value}${pack.query ?? ""}`;
  const camel = pack.renderFn;
  const code: Record<Tab, { lang: string; code: string }> = {
    React: { lang: "TSX · client or server", code: `import Avatar from "${pack.importPath}";\n\n<Avatar avatar="${value}" size={${size}}${pack.jsx ?? ""} />` },
    RSC: { lang: "TSX · server component", code: `// No "use client" needed: it is plain SVG and CSS.\nimport Avatar from "${pack.importPath}";\n\nexport default function Team() {\n  return <Avatar avatar="${value}" size={${size}}${pack.jsx ?? ""} />;\n}` },
    HTML: { lang: "HTML", code: `<img src="${SITE_URL}/api/avatar?avatar=${value}&size=${size * 2}${pack.query ?? ""}"\n     width="${size}" height="${size}" alt="${item.name}">` },
    JS: { lang: "JS · any framework", code: `import { ${camel} } from "${pack.corePath}";\n\nconst svg = ${camel}({ avatar: "${value}", size: ${size} });\ndocument.querySelector("#slot").innerHTML = svg;` },
    URL: { lang: "URL", code: `${api}\n${api.replace("size=256", "size=512")}&format=png` },
  };

  const visible = (() => {
    const total = pack.items.length;
    const count = Math.min(5, total);
    const start = Math.max(0, Math.min(total - count, index - Math.floor(count / 2)));
    return pack.items.slice(start, start + count);
  })();

  const copySvg = async () => {
    try {
      const response = await fetch(`${base}&size=256`);
      await copy(await response.text(), `${item.name} SVG`);
    } catch {
      await copy(code.JS.code, "Code");
    }
  };

  return (
    <dialog ref={ref} className="pdlg" tabIndex={-1} aria-label={`${item.name}, ${pack.title}`} onClose={() => onChange(null)} onClick={(event) => { if (event.target === ref.current) onChange(null); }}>
      <div className="pdlg-left">
        <div className="pdlg-stage" key={`${item.id}-${replay}`}>{pack.render(item.id, 176)}</div>
        <div className="pdlg-strip">
          <button type="button" className="pdlg-arrow" aria-label="Previous" onClick={() => go(-1)}>←</button>
          {visible.map((other) => (
            <button key={other.id} type="button" className="pdlg-thumb" aria-current={other.id === item.id} aria-label={other.name} onClick={() => { setReplay((n) => n + 1); onChange(other.id); }}>
              {pack.render(other.id, 34)}
            </button>
          ))}
          <button type="button" className="pdlg-arrow" aria-label="Next" onClick={() => go(1)}>→</button>
        </div>
        <div className="pdlg-tools">
          <button type="button" onClick={() => setReplay((n) => n + 1)}>↻ Replay</button>
        </div>
        <div className="pdlg-sizes" role="group" aria-label="Size">
          {SIZES.map((s) => (
            <button key={s} type="button" aria-pressed={s === size} onClick={() => setSize(s)}>
              <span className="pdlg-size-face">{pack.render(item.id, s)}</span>
              <span>{s}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="pdlg-right">
        <button type="button" className="pdlg-close" aria-label="Close" onClick={() => onChange(null)}>×</button>
        <p className="pdlg-crumb">{pack.title} <span>›</span> <b>{item.id}</b></p>
        <div className="pdlg-title">
          <h2>{item.name}</h2>
          {item.colour ? <span className="pdlg-hex"><i style={{ background: item.colour }} />{item.colour.toUpperCase()}</span> : null}
        </div>
        {item.note ? <p className="pdlg-note">{item.note}</p> : null}
        <button type="button" className="pdlg-primary" onClick={copySvg}>Copy SVG</button>
        <div className="pdlg-downloads">
          <a href={`${base}&size=512&download=1`} download>SVG</a>
          <a href={`${base}&size=512&format=png&download=1`} download>PNG</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label="GitHub">GitHub</a>
        </div>
        <div className="pdlg-tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <CodeBlock lang={code[tab].lang} code={code[tab].code} />
        <button type="button" className="pdlg-details" aria-expanded={details} onClick={() => setDetails((on) => !on)}>
          Details <span>{details ? "⌃" : "›"}</span>
        </button>
        {details ? (
          <dl className="pdlg-facts">
            <dt>Id</dt><dd>{value}</dd>
            <dt>Import</dt><dd>{pack.importPath}</dd>
            <dt>Drawing</dt><dd>One SVG, drawn from code. No script, no filter, no client component.</dd>
            <dt>Motion</dt><dd>Respects reduced motion. Set motion to off, hover, auto or always.</dd>
            <dt>Link</dt><dd>{SITE_URL}{pack.page}{hashFor(pack, item.id)}</dd>
          </dl>
        ) : null}
      </div>
    </dialog>
  );
}
