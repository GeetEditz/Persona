"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { trackPointer } from "persona-avatars";
import Link from "next/link";
import { ALL_ITEMS, ITEM_BY_KEY, PACKS, PACK_BY_KEY, imagePath, snippet, type Item, type PackKey } from "@/lib/explore";
import { SITE_URL } from "@/lib/site";
import { playTick, setSound, soundOn, subscribeSound, unlockTick } from "@/lib/tick";
import Dropdown from "./dropdown";
import { useCopy } from "./toaster";
import "persona-avatars/styles/blips.css";
import "persona-avatars/styles/blooms.css";
import "persona-avatars/styles/doodles.css";
import "persona-avatars/styles/gems.css";
import "persona-avatars/styles/jellies.css";
import "persona-avatars/styles/moods.css";
import "persona-avatars/styles/planets.css";
import "persona-avatars/styles/presence.css";
import "./explorer.css";

type View = "curve" | "grid";
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** The two lines the avatars travel between: the same path they follow, held above and below it. */
const GAP = (narrow: boolean) => (narrow ? 64 : 112);
const place = (k: number, narrow: boolean) => {
  const ak = Math.abs(k);
  return { x: k * GAP(narrow) + Math.tanh(k * 2.2) * (narrow ? 70 : 120), y: -ak * ak * (narrow ? 7 : 15) + 40 };
};
function curve(narrow: boolean, side: -1 | 1) {
  const reach = narrow ? 3.2 : 6.4;
  const off = (narrow ? 70 : 118) * side;
  let d = "";
  for (let k = -reach; k <= reach + 0.01; k += 0.2) {
    const { x, y } = place(k, narrow);
    d += `${d ? "L" : "M"}${x.toFixed(1)} ${(y + off).toFixed(1)}`;
  }
  return d;
}
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One avatar, drawn from code. Only the one in the middle moves and looks at the pointer. */
const Piece = memo(function Piece({ item, style, tile, live, size }: { item: Item; style?: string; tile?: string; live: boolean; size: number }) {
  const html = useMemo(() => PACK_BY_KEY[item.pack].draw(item, { size, motion: live ? "always" : "off", style, tile }), [item, style, tile, live, size]);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const svg = host.current?.querySelector("svg");
    svg?.setAttribute("aria-hidden", "true");
    if (live && svg) return trackPointer(svg as SVGSVGElement);
  }, [html, live]);
  return <div ref={host} className="ex-art" dangerouslySetInnerHTML={{ __html: html }} />;
});

export default function Explorer() {
  const params = useSearchParams();
  const copy = useCopy();
  const first = ITEM_BY_KEY.get(params.get("a") ?? "") ?? ITEM_BY_KEY.get("doodles/pip")!;
  const [filter, setFilter] = useState<"all" | PackKey>((params.get("c") as PackKey) in PACK_BY_KEY ? (params.get("c") as PackKey) : "all");
  const items = useMemo(() => (filter === "all" ? ALL_ITEMS : PACK_BY_KEY[filter].items), [filter]);
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex((i) => i.key === first.key)));
  const [pos, setPos] = useState(index);
  const [styleSel, setStyleSel] = useState(params.get("s") ?? "");
  const [tileSel, setTileSel] = useState(params.get("t") ?? "");
  const [view, setView] = useState<View>(params.get("v") === "grid" ? "grid" : "curve");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [narrow, setNarrow] = useState(false);
  const sound = useSyncExternalStore(subscribeSound, soundOn, () => true);
  const posRef = useRef(index);
  const dragging = useRef(false);
  const moved = useRef(false);
  const search = useRef<HTMLInputElement>(null);

  const at = mod(index, items.length);
  const item = items[at];
  const pack = PACK_BY_KEY[item.pack];
  const style = pack.styles.includes(styleSel) ? styleSel : pack.styles[0];
  const tile = pack.tiles.includes(tileSel) ? tileSel : pack.tiles[0];

  /** Move to an avatar. `jump` skips the glide, for big moves. */
  const go = useCallback((to: number, jump = false) => {
    const next = to;
    setIndex(next);
    if (jump || matchMedia("(prefers-reduced-motion: reduce)").matches) { posRef.current = next; setPos(next); }
  }, []);

  useEffect(() => {
    const q = matchMedia("(max-width: 720px)");
    const on = () => setNarrow(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  // The glide: the carousel eases toward the chosen avatar.
  useEffect(() => {
    let raf = 0;
    const step = () => {
      if (!dragging.current) {
        const d = index - posRef.current;
        if (Math.abs(d) < 0.002) { posRef.current = index; setPos(index); return; }
        posRef.current += d * 0.17;
        setPos(posRef.current);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [index]);

  // The address always says what is on screen, so a link shares it.
  useEffect(() => {
    const q = new URLSearchParams({ a: item.key });
    if (filter !== "all") q.set("c", filter);
    if (styleSel) q.set("s", styleSel);
    if (tileSel) q.set("t", tileSel);
    if (view === "grid") q.set("v", "grid");
    window.history.replaceState(null, "", `?${q}`);
  }, [item.key, filter, styleSel, tileSel, view]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement)?.closest("input, textarea, [role=listbox]");
      if (event.key === "/" && !typing) { event.preventDefault(); setSearching(true); }
      if (typing || view !== "curve") return;
      if (event.key === "ArrowRight") go(index + 1);
      if (event.key === "ArrowLeft") go(index - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [go, index, view]);

  useEffect(() => { if (searching) search.current?.focus(); }, [searching]);

  useEffect(() => {
    const wake = () => unlockTick();
    for (const type of ["pointerdown", "keydown", "wheel"]) addEventListener(type, wake, { passive: true });
    return () => { for (const type of ["pointerdown", "keydown", "wheel"]) removeEventListener(type, wake); };
  }, []);

  // A click each time a new avatar passes the middle, a little higher when the carousel is moving fast.
  const lastCentre = useRef(Math.round(index));
  const centreNow = Math.round(pos);
  useEffect(() => {
    if (centreNow === lastCentre.current) return;
    const speed = Math.min(1, Math.abs(index - posRef.current) / 4);
    lastCentre.current = centreNow;
    playTick(0.92 + speed * 0.25 + Math.random() * 0.06);
  }, [centreNow, index]);

  const setCollection = (value: string) => {
    const next = value as "all" | PackKey;
    const list = next === "all" ? ALL_ITEMS : PACK_BY_KEY[next].items;
    const to = Math.max(0, list.findIndex((i) => (next === "all" ? i.key === item.key : i.pack === next)));
    setFilter(next);
    setIndex(to);
    posRef.current = to;
    setPos(to);
  };

  const choose = (picked: Item) => {
    const here = items.findIndex((i) => i.key === picked.key);
    if (here >= 0) go(here, true);
    else { setFilter("all"); const all = ALL_ITEMS.findIndex((i) => i.key === picked.key); setIndex(all); posRef.current = all; setPos(all); }
    setSearching(false);
    setQuery("");
    setView("curve");
  };

  // Dragging the stage scrolls through the avatars.
  const down = useRef<{ x: number; at: number } | null>(null);
  const onDown = (event: React.PointerEvent) => { down.current = { x: event.clientX, at: posRef.current }; moved.current = false; };
  const onMove = (event: React.PointerEvent) => {
    if (!down.current) return;
    const dx = event.clientX - down.current.x;
    if (!dragging.current && Math.abs(dx) > 6) { dragging.current = true; moved.current = true; (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId); }
    if (!dragging.current) return;
    posRef.current = down.current.at - dx / 110;
    setPos(posRef.current);
  };
  const onUp = () => {
    down.current = null;
    if (!dragging.current) return;
    dragging.current = false;
    setIndex(Math.round(posRef.current));
  };
  const wheel = useRef(0);
  const onWheel = (event: React.WheelEvent) => {
    wheel.current += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(wheel.current) < 70) return;
    go(index + Math.sign(wheel.current));
    wheel.current = 0;
  };

  const download = () => {
    const svg = pack.draw(item, { size: 512, motion: "always", style, tile, embed: true });
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${item.pack}-${item.id}.svg` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? ALL_ITEMS.filter((i) => `${i.name} ${i.id} ${i.pack} ${i.category}`.toLowerCase().includes(q)).slice(0, 8) : [];
  }, [query]);

  const span = narrow ? 3 : 5;
  const centre = Math.round(pos);
  const slots: number[] = [];
  for (let i = centre - span; i <= centre + span; i++) slots.push(i);
  const options = [{ value: "all", label: `All collections (${ALL_ITEMS.length})` }, ...PACKS.map((p) => ({ value: p.key, label: `${p.label} (${p.items.length})` }))];

  return (
    <main className="ex">
      {view === "curve" ? (
        <div className="ex-stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel}>
          <div className="ex-column" aria-hidden />
          <svg className="ex-lines" width="1" height="1" aria-hidden>
            <path d={curve(narrow, -1)} />
            <path d={curve(narrow, 1)} />
          </svg>
          <div className="ex-glow" aria-hidden />
          {slots.map((i) => {
            const slotItem = items[mod(i, items.length)];
            const k = i - pos;
            const ak = Math.abs(k);
            const { x, y } = place(k, narrow);
            const scale = 0.6 + 1.25 * Math.max(0, 1 - ak);
            return (
              <button
                key={i}
                type="button"
                className="ex-slot"
                aria-label={slotItem.name}
                aria-current={i === index ? "true" : undefined}
                tabIndex={i === index ? 0 : -1}
                onClick={() => { if (!moved.current) go(i); }}
                style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${k * 5}deg) scale(${scale})`, opacity: clamp(1 - (ak - span + 1.6) / 1.6, 0, 1), filter: ak > 2.2 ? `blur(${((ak - 2.2) * (narrow ? 1.6 : 1.5)).toFixed(1)}px)` : undefined, zIndex: 20 - Math.round(ak * 3) }}
              >
                <Piece item={slotItem} style={style} tile={tile} live={i === index} size={130} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="ex-grid" role="list">
          {items.map((it, i) => (
            <button key={it.key} type="button" role="listitem" className="ex-cell" aria-label={it.name} aria-current={i === at ? "true" : undefined} onClick={() => choose(it)}>
              <Piece item={it} style={style} tile={tile} live={false} size={84} />
              <span>{it.name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="ex-info">
        <div className="ex-title">
          <button type="button" className="ex-step" aria-label="Previous avatar" onClick={() => go(index - 1)} >‹</button>
          <h1>{item.name}</h1>
          <button type="button" className="ex-step" aria-label="Next avatar" onClick={() => go(index + 1)} >›</button>
        </div>
        <p className="ex-sub"><Link href={pack.page}>{pack.label}</Link> · {title(item.category)} · {at + 1} of {items.length}</p>

        <div className="ex-actions" role="toolbar" aria-label="Actions">
          <button type="button" className="ex-primary" onClick={download} title="Download SVG"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 16h12" /></svg>SVG</button>
          <button type="button" onClick={() => copy(snippet(item, style, tile), "React code")} title="Copy React code"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m7 6-4 4 4 4m6-8 4 4-4 4" /></svg>Code</button>
          <button type="button" onClick={() => copy(`${SITE_URL}${imagePath(item, style, tile)}`, "Image link")} title="Copy image link"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.9.9m1.3 5.4a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.9-.9" /></svg>Link</button>
          <button type="button" onClick={() => setSearching((s) => !s)} aria-expanded={searching} title="Search (press /)"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3 3" /></svg>Search</button>
        </div>

        {searching && (
          <div className="ex-search">
            <input ref={search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all avatars" aria-label="Search avatars" onKeyDown={(e) => { if (e.key === "Escape") setSearching(false); if (e.key === "Enter" && matches[0]) choose(matches[0]); }} />
            {matches.length > 0 && (
              <ul>
                {matches.map((m) => (
                  <li key={m.key}><button type="button" onClick={() => choose(m)}><span className="ex-mini"><Piece item={m} live={false} size={32} /></span>{m.name}<em>{PACK_BY_KEY[m.pack].label}</em></button></li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="ex-bar">
          <Dropdown label="Collection" value={filter} options={options} onChange={setCollection} />
          <button type="button" className="ex-sound" aria-pressed={sound} aria-label={sound ? "Mute clicks" : "Turn on clicks"} title={sound ? "Mute clicks" : "Turn on clicks"} onClick={() => { unlockTick(); setSound(!sound); if (!sound) setTimeout(() => playTick(1), 30); }}>
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3.5 8v4h3L11 15.5v-11L6.5 8h-3Z" />
              {sound ? <path d="M13.5 7.5a3.6 3.6 0 0 1 0 5M15.5 5.5a6.4 6.4 0 0 1 0 9" /> : <path d="m14 8 4 4m0-4-4 4" />}
            </svg>
          </button>
          <div className="ex-seg" role="group" aria-label="View">
            {(["curve", "grid"] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{title(v)}</button>)}
          </div>
        </div>

        {pack.styles.length > 0 && (
          <div className="ex-strip" role="group" aria-label={pack.styleProp === "state" ? "State" : "Style"}>
            {pack.styles.map((s) => (
              <button key={s} type="button" aria-pressed={s === style} onClick={() => setStyleSel(s)}>
                <Piece item={item} style={s} tile={tile} live={false} size={52} />
                <span>{title(s)}</span>
              </button>
            ))}
          </div>
        )}
        {pack.tiles.length > 0 && (
          <div className="ex-seg ex-tiles" role="group" aria-label="Shape">
            {pack.tiles.map((t) => <button key={t} type="button" aria-pressed={t === tile} onClick={() => setTileSel(t)}>{t === "none" || t === "auto" ? "Free" : title(t)}</button>)}
          </div>
        )}
        <p className="ex-hint">Drag, scroll or use the arrow keys. Press / to search.</p>
      </div>
    </main>
  );
}
