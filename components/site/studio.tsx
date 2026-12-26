"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Avatar } from "persona-avatars";
import { EXECUTIVE_PACK, renderAvatarSvg, type AvatarParts, type AvatarRecipe, type AvatarShape, type AvatarState } from "persona-avatars/core";
import { useCopy } from "./toaster";
import CodeBlock from "./code-block";
import { SITE_URL } from "@/lib/site";
import "./studio.css";

type Slot = keyof AvatarRecipe;

const GROUPS: { name: string; slots: { slot: Slot; label: string; none?: boolean }[] }[] = [
  { name: "Face", slots: [
    { slot: "skin", label: "Skin" }, { slot: "face", label: "Face shape" }, { slot: "eyes", label: "Eyes" },
    { slot: "iris", label: "Eye colour" }, { slot: "brows", label: "Brows" }, { slot: "nose", label: "Nose" },
    { slot: "mouth", label: "Mouth" }, { slot: "mark", label: "Mark", none: true },
  ] },
  { name: "Hair", slots: [
    { slot: "hair", label: "Style" }, { slot: "hairColor", label: "Colour" }, { slot: "beard", label: "Beard", none: true },
  ] },
  { name: "Wear", slots: [
    { slot: "outfit", label: "Outfit" }, { slot: "outfitColor", label: "Outfit colour" }, { slot: "shirtColor", label: "Shirt" },
    { slot: "tie", label: "Tie", none: true }, { slot: "tieColor", label: "Tie colour" },
    { slot: "glasses", label: "Glasses", none: true }, { slot: "frameColor", label: "Frames" },
    { slot: "earrings", label: "Earrings", none: true }, { slot: "metal", label: "Metal" },
  ] },
  { name: "Backdrop", slots: [{ slot: "background", label: "Colour" }] },
];

const COLOUR_SLOTS = new Set<Slot>(["skin", "iris", "hairColor", "outfitColor", "shirtColor", "tieColor", "metal", "frameColor", "background"]);
// Which part of the 160-unit drawing each option row zooms to, so a thumbnail shows what changes.
const FOCUS: Partial<Record<Slot, string>> = {
  eyes: "56 43 48 48", brows: "56 36 48 48", nose: "56 52 48 48", mouth: "56 66 48 48", mark: "58 28 44 44",
  face: "26 14 108 108", hair: "14 0 132 132", beard: "44 62 72 72", glasses: "46 36 68 68", earrings: "36 46 88 88",
  outfit: "16 84 128 76", tie: "56 98 48 48",
};
const SHAPES: AvatarShape[] = ["circle", "squircle", "square"];
const STATES: AvatarState[] = ["idle", "talking", "thinking", "happy"];
const PRESETS = EXECUTIVE_PACK.presets;

const parts = (slot: string) => Object.keys(EXECUTIVE_PACK.parts[slot] ?? {});
const colours = (slot: string) => Object.keys(EXECUTIVE_PACK.colors[slot] ?? {});
const optionsOf = (slot: Slot, none?: boolean) => [...(none ? ["none"] : []), ...(COLOUR_SLOTS.has(slot) ? colours(slot) : parts(slot))];
const nice = (id: string) => id.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
const swatch = (slot: Slot, id: string) => Object.values(EXECUTIVE_PACK.colors[slot]?.[id] ?? {})[0] ?? "#888";

function readHash(): { preset?: string; over: AvatarParts; shape?: AvatarShape } {
  const q = new URLSearchParams(location.hash.slice(1));
  const over: Record<string, string> = {};
  for (const group of GROUPS) for (const { slot } of group.slots) {
    const v = q.get(slot);
    if (v && (v === "none" || optionsOf(slot).includes(v))) over[slot] = v;
  }
  const preset = q.get("p");
  const shape = q.get("shape") as AvatarShape | null;
  return {
    preset: preset && PRESETS.some((p) => p.id === preset) ? preset : undefined,
    over: over as AvatarParts,
    shape: shape && SHAPES.includes(shape) ? shape : undefined,
  };
}

function Thumb({ slot, id, preset, over, active, onPick }: { slot: Slot; id: string; preset: string; over: AvatarParts; active: boolean; onPick: () => void }) {
  const isColour = COLOUR_SLOTS.has(slot);
  const html = useMemo(() => {
    if (isColour) return "";
    const svg = renderAvatarSvg({ avatar: `executive/${preset}`, parts: { ...over, [slot]: id }, size: 56, shape: "circle", motion: "off", embedStyles: false, idPrefix: `st-${slot}-${id}` });
    const box = FOCUS[slot];
    return box ? svg.replace('viewBox="0 0 160 160"', `viewBox="${box}"`) : svg;
  }, [isColour, preset, over, slot, id]);
  return (
    <button type="button" className="st-opt" aria-pressed={active} aria-label={nice(id)} title={nice(id)} onClick={onPick}>
      {isColour
        ? <span className="st-swatch" style={{ background: id === "none" ? "transparent" : swatch(slot, id) }} />
        : id === "none"
          ? <span className="st-none" aria-hidden="true">∅</span>
          : <span className="st-thumb" dangerouslySetInnerHTML={{ __html: html }} />}
    </button>
  );
}

export default function Studio() {
  const copy = useCopy();
  const [preset, setPreset] = useState("mei");
  const [over, setOver] = useState<AvatarParts>({});
  const [shape, setShape] = useState<AvatarShape>("circle");
  const [state, setState] = useState<AvatarState>("idle");
  const [tab, setTab] = useState(0);
  const [tabCode, setTabCode] = useState<"React" | "URL" | "JS">("React");
  const [ready, setReady] = useState(false);

  // Read a shared link once the page is up, a frame later so the first paint matches the server.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = readHash();
      if (saved.preset) setPreset(saved.preset);
      if (saved.shape) setShape(saved.shape);
      setOver(saved.over);
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // The address always describes this avatar, so the link is the share link.
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams({ p: preset, shape });
    for (const [slot, id] of Object.entries(over)) if (id) q.set(slot, id);
    history.replaceState(null, "", `#${q}`);
  }, [ready, preset, over, shape]);

  const recipe = useMemo(() => ({ ...(PRESETS.find((p) => p.id === preset) ?? PRESETS[0]).recipe, ...over }) as AvatarRecipe, [preset, over]);
  const set = useCallback((slot: Slot, id: string) => setOver((o) => ({ ...o, [slot]: id })), []);

  const randomise = () => {
    const next: Record<string, string> = {};
    for (const group of GROUPS) for (const { slot, none } of group.slots) {
      const all = optionsOf(slot, none);
      next[slot] = all[Math.floor(Math.random() * all.length)];
    }
    setOver(next as AvatarParts);
  };
  const reset = () => setOver({});
  const pickPreset = (id: string) => { setPreset(id); setOver({}); };

  const changed = Object.entries(over).filter(([slot, id]) => id && id !== (PRESETS.find((p) => p.id === preset)?.recipe as Record<string, string>)[slot]);
  const partsProp = changed.map(([slot, id]) => `${slot}: "${id}"`).join(", ");
  const partsQuery = changed.map(([slot, id]) => `${slot}:${id}`).join(",");
  const shapeProp = shape === "circle" ? "" : ` shape="${shape}"`;
  const reactCode = `import { Avatar } from "persona-avatars";\n\n<Avatar avatar="executive/${preset}"${changed.length ? ` parts={{ ${partsProp} }}` : ""}${shapeProp} size={96} interactive />`;
  const query = `avatar=executive/${preset}${partsQuery ? `&parts=${partsQuery}` : ""}&shape=${shape}`;
  const urlCode = `${SITE_URL}/api/avatar?${query}&size=256\n${SITE_URL}/api/avatar?${query}&size=512&format=png`;
  const jsCode = `import { renderAvatarSvg } from "persona-avatars/core";\n\nconst svg = renderAvatarSvg({\n  avatar: "executive/${preset}",${changed.length ? `\n  parts: { ${partsProp} },` : ""}\n  shape: "${shape}",\n  size: 256,\n});`;
  const code = { React: reactCode, URL: urlCode, JS: jsCode }[tabCode];

  const svgText = () => renderAvatarSvg({ avatar: `executive/${preset}`, parts: over, shape, size: 256 });
  const download = () => {
    const url = URL.createObjectURL(new Blob([svgText()], { type: "image/svg+xml" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `persona-${preset}.svg` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const group = GROUPS[tab];

  return (
    <div className="st">
      <section className="st-stage-card" aria-label="Preview">
        <div className="st-stage">
          <Avatar avatar={`executive/${preset}`} parts={over} shape={shape} state={state} size={220} interactive aria-label="Your avatar" />
        </div>
        <p className="st-hint">Move your pointer around. The eyes follow.</p>
        <div className="st-chips" role="group" aria-label="Shape">
          {SHAPES.map((s) => <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)}>{nice(s)}</button>)}
        </div>
        <div className="st-chips" role="group" aria-label="Mood">
          {STATES.map((s) => <button key={s} type="button" aria-pressed={state === s} onClick={() => setState(s)}>{nice(s)}</button>)}
        </div>
        <div className="st-actions">
          <button type="button" onClick={randomise}>Randomise</button>
          <button type="button" onClick={reset}>Reset</button>
        </div>
        <div className="st-presets" aria-label="Start from a preset">
          <p>Start from</p>
          <div>
            {PRESETS.map((p) => (
              <button key={p.id} type="button" aria-pressed={preset === p.id} aria-label={p.name} title={p.name} onClick={() => pickPreset(p.id)}>
                <span dangerouslySetInnerHTML={{ __html: renderAvatarSvg({ avatar: `executive/${p.id}`, size: 40, shape: "circle", motion: "off", embedStyles: false, idPrefix: `st-pre-${p.id}` }) }} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="st-controls" aria-label="Customise">
        <div className="st-tabs" role="tablist">
          {GROUPS.map((g, i) => <button key={g.name} role="tab" type="button" aria-selected={tab === i} onClick={() => setTab(i)}>{g.name}</button>)}
        </div>
        <div className="st-rows" role="tabpanel">
          {group.slots.map(({ slot, label, none }) => (
            <div key={slot} className="st-row">
              <h3>{label}</h3>
              <div className="st-options">
                {optionsOf(slot, none).map((id) => (
                  <Thumb key={id} slot={slot} id={id} preset={preset} over={over} active={recipe[slot] === id} onPick={() => set(slot, id)} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="st-export">
          <div className="st-export-actions">
            <button type="button" className="st-primary" onClick={() => copy(svgText(), "Your avatar as SVG")}>Copy SVG</button>
            <button type="button" onClick={download}>SVG</button>
            <a href={`/api/avatar?${query}&size=512&format=png&download=1`} download>PNG</a>
            <button type="button" onClick={() => copy(location.href, "Link to this avatar")}>Copy link</button>
          </div>
          <div className="st-chips st-code-tabs" role="group" aria-label="Code">
            {(["React", "URL", "JS"] as const).map((t) => <button key={t} type="button" aria-pressed={tabCode === t} onClick={() => setTabCode(t)}>{t}</button>)}
          </div>
          <CodeBlock key={tabCode + code} code={code} lang={tabCode === "URL" ? "URL" : tabCode === "JS" ? "JS · any framework" : "TSX · client or server"} />
        </div>
      </section>
    </div>
  );
}
