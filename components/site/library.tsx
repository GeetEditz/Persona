"use client";

import { useMemo, useState } from "react";
import { Avatar, EXECUTIVE_PACK, resolveAvatar, type AvatarShape } from "persona-avatars";
import catalog from "persona-avatars/catalog";
import { FitTitle } from "@/components/fit-title";
import { PACKAGE_NAME, SAMPLE_NAMES } from "@/lib/site";
import { SKETCH } from "@/lib/sketch";
import { SketchFace } from "./sketch-face";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import CodeBlock from "./code-block";
import Dropdown from "./dropdown";
import LibraryDock, { SHAPES, type Palette } from "./library-dock";
import { useCopy } from "./toaster";

const SECTIONS = [["try", "Try a name"], ["shapes", "Shapes"], ["executive", "Executive"], ["sketch", "Sketch"]] as const;

const FILTERS = [
  { id: "skin", label: "Skin tone", options: ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"], match: (r: Record<string, string>, v: string) => r.skin === v },
  { id: "accessory", label: "Accessory", options: ["glasses", "earrings", "tie", "beard"], match: (r: Record<string, string>, v: string) => r[v] !== "none" },
  { id: "outfit", label: "Outfit", options: ["blazer", "turtleneck", "blouse", "sweater", "mandarin"], match: (r: Record<string, string>, v: string) => r.outfit === v },
];

const SKIN_SWATCH: Record<string, string> = Object.fromEntries(Object.entries(EXECUTIVE_PACK.colors.skin).map(([id, tones]) => [id, tones.skin]));
const optionLabel = (value: string) => (SKIN_SWATCH[value] ? `Tone ${value.slice(1)}` : value[0].toUpperCase() + value.slice(1));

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
  const pack = useMemo<DialogPack>(() => ({
    key: "executive",
    title: "Executive",
    page: "/library",
    items: catalog.map((entry) => ({ id: entry.slug, name: entry.name, note: "A finished portrait. The same one, every time." })),
    value: (id) => `executive/${id}`,
    importPath: PACKAGE_NAME,
    corePath: `${PACKAGE_NAME}/core`,
    renderFn: "renderAvatarSvg",
    jsx: attrs,
    query: `${shape === "auto" ? "" : `&shape=${shape}`}${colors ? `&palette=${colors}` : ""}`,
    render: (id, size) => <Avatar avatar={`executive/${id}`} size={size} interactive shape={shape} colors={colors} />,
  }), [attrs, shape, colors]);
  const [open, setOpen] = useDialogHash(pack);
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
            <Dropdown
              key={filter.id}
              label={filter.label}
              value={filters[filter.id] ?? ""}
              options={[{ value: "", label: "Any" }, ...filter.options.map((o) => ({ value: o, label: optionLabel(o), swatch: SKIN_SWATCH[o] }))]}
              onChange={(value) => setFilters({ ...filters, [filter.id]: value })}
            />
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
                  <button type="button" className="card-face" aria-label={`Open ${entry.name}`} onClick={() => setOpen(entry.slug)}>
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

      <section id="sketch" className="section">
        <div className="pack-head">
          <h2>Sketch <small>{SKETCH.length} hand-drawn</small></h2>
        </div>
        <p>Blink and follow the pointer. Click one to save it as a still image, or import it from <code>{PACKAGE_NAME}/sketch</code>.</p>
        <ul className="grid">
          {SKETCH.map((face) => (
            <li key={face.slug}>
              <a className="sketch-face" href={face.image} download={`${face.slug}.webp`} aria-label={`Download ${face.name}`}>
                <SketchFace slug={face.slug} tile />
              </a>
              <span className="card-name">{face.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
      <LibraryDock shape={shape} palette={palette} onShape={setShape} onPalette={setPalette} />
    </main>
  );
}
