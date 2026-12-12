"use client";

import { useState } from "react";
import { Avatar, PALETTES, resolveAvatar, type AvatarShape, type PaletteName } from "@persona/avatars";
import catalog from "@persona/avatars/catalog";
import { FitTitle } from "@/components/fit-title";
import { PACKAGE_NAME, SAMPLE_NAMES } from "@/lib/site";
import CodeBlock from "./code-block";
import { useCopy } from "./toaster";

const SHAPES: AvatarShape[] = ["auto", "circle", "squircle", "square"];
type Palette = PaletteName | "default";
const SECTIONS = [["try", "Try a name"], ["shapes", "Shapes"], ["executive", "Executive"]] as const;

const FILTERS = [
  { id: "skin", label: "Skin tone", options: ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"], match: (r: Record<string, string>, v: string) => r.skin === v },
  { id: "accessory", label: "Accessory", options: ["glasses", "earrings", "tie", "beard"], match: (r: Record<string, string>, v: string) => r[v] !== "none" },
  { id: "outfit", label: "Outfit", options: ["blazer", "turtleneck", "blouse", "sweater", "mandarin"], match: (r: Record<string, string>, v: string) => r.outfit === v },
];

function query(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
  return search.toString();
}

export default function Library() {
  const [name, setName] = useState("Maria Mitchell");
  const [sample, setSample] = useState(0);
  const [shape, setShape] = useState<AvatarShape>("auto");
  const [palette, setPalette] = useState<Palette>("default");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const copy = useCopy();

  const colors = palette === "default" ? undefined : palette;
  const look = { shape, colors };
  const urlLook = { shape: shape === "auto" ? undefined : shape, palette: colors };
  const attrs = `${shape === "auto" ? "" : ` shape="${shape}"`}${colors ? ` colors="${colors}"` : ""}`;
  const snippet = `import Avatar from "${PACKAGE_NAME}";\n\n<Avatar name={${JSON.stringify(name)}} size={64}${attrs} interactive />`;
  const visible = catalog.filter((entry) => FILTERS.every((f) => !filters[f.id] || f.match(entry.recipe, filters[f.id])));
  const skin = resolveAvatar({ name }).recipe.skin;

  return (
    <main className="page">
      <div className="page-title">
        <FitTitle text="Library" stretch={0.3} squash={1} fontWeight={800} letterSpacing={-0.04} />
      </div>
      <p className="meta"><code>{PACKAGE_NAME}</code><span>{catalog.length} pinned portraits</span><span>endless from names</span></p>
      <p className="lead">
        Click a portrait to copy its JSX, grab a single SVG, or{" "}
        <a className="link" href={`/api/avatars/zip?${query(urlLook)}`}>download them all (.zip)</a>.
      </p>

      <nav className="toc" aria-label="On this page">
        <span>On this page</span>
        {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <section id="try" className="section">
        <h2>Try a name</h2>
        <div className="try-row">
          <input aria-label="Name" value={name} maxLength={80} placeholder="Type a name, email or ID" onChange={(e) => setName(e.target.value)} />
          <button type="button" className="ghost" onClick={() => { setName(SAMPLE_NAMES[sample % SAMPLE_NAMES.length]); setSample(sample + 1); }}>Shuffle</button>
        </div>
        <div className="try-preview">
          <Avatar name={name} size={168} interactive {...look} />
          <div className="try-small">
            {[64, 40, 24].map((size) => <Avatar key={size} name={name} size={size} {...look} />)}
          </div>
          <span className="meta">skin {skin}</span>
        </div>
        <CodeBlock code={snippet} />
        <div className="actions">
          <a className="ghost" href={`/api/avatar?${query({ name, size: "320", download: "1", ...urlLook })}`}>Download SVG</a>
          <a className="ghost" href={`/api/avatar?${query({ name, size: "512", format: "png", download: "1", ...urlLook })}`}>Download PNG</a>
        </div>
      </section>

      <section id="shapes" className="section">
        <h2>Shapes</h2>
        <div className="shape-row">
          {SHAPES.map((option) => (
            <figure key={option}>
              <Avatar avatar="executive/mei" size={72} shape={option} colors={colors} />
              <figcaption>{option}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="executive" className="section">
        <div className="pack-head">
          <h2>Executive <small>{visible.length} of {catalog.length}</small></h2>
          <a className="ghost" href={`/api/avatars/zip?${query(urlLook)}`}>Download ZIP</a>
        </div>
        <div className="filters">
          {FILTERS.map((filter) => (
            <label key={filter.id}>
              {filter.label}
              <select value={filters[filter.id] ?? ""} onChange={(e) => setFilters({ ...filters, [filter.id]: e.target.value })}>
                <option value="">Any</option>
                {filter.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          ))}
        </div>
        {visible.length === 0 ? (
          <p>No finished portrait matches yet. <button type="button" className="ghost" onClick={() => setFilters({})}>Clear filters</button></p>
        ) : (
          <ul className="grid">
            {visible.map((entry) => {
              const jsx = `<Avatar avatar="${entry.id}" name="${entry.name}" size={64}${attrs} />`;
              return (
                <li key={entry.id}>
                  <button type="button" className="card-face" aria-label={`Copy JSX for ${entry.name}`} onClick={() => copy(jsx, entry.name)}>
                    <Avatar avatar={entry.id} size={104} interactive tabIndex={-1} aria-hidden {...look} />
                  </button>
                  <span className="card-name">{entry.name}</span>
                  <span className="card-actions">
                    <button type="button" className="ghost" onClick={() => copy(jsx, entry.name)}>copy</button>
                    <a className="ghost" href={`/api/avatar?${query({ avatar: entry.id, size: "320", download: "1", ...urlLook })}`}>svg</a>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="dock">
        <div role="group" aria-label="Shape">
          {SHAPES.map((option) => <button key={option} type="button" aria-pressed={shape === option} onClick={() => setShape(option)}>{option}</button>)}
        </div>
        <label>
          <span className="sr-only">Palette</span>
          <select value={palette} onChange={(e) => setPalette(e.target.value as Palette)}>
            <option value="default">default</option>
            {Object.keys(PALETTES).map((key) => <option key={key} value={key}>{key}</option>)}
          </select>
        </label>
      </div>
    </main>
  );
}
