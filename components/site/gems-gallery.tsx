"use client";

import { useMemo, useState } from "react";
import Avatar, { GEMS, GEM_PALETTES, GEM_TILES, buildGemsStylesheet, tint, type GemPalette, type GemTile } from "persona-avatars/gems";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import FloatingDock from "./floating-dock";
import "./moods-gallery.css";

// One copy for every stone on the page.
const CSS = buildGemsStylesheet();

const packFor = (tile: GemTile, palette: GemPalette): DialogPack => ({
  key: "gems",
  title: "Gems",
  page: "/gems",
  items: GEMS.map(({ id, name, colour, note }) => ({ id, name, colour: tint(colour, palette), note })),
  value: (id) => `gems/${id}`,
  importPath: "persona-avatars/gems",
  corePath: "persona-avatars/gems/core",
  renderFn: "renderGemsSvg",
  jsx: `${tile === "none" ? "" : ` tile="${tile}"`}${palette === "natural" ? "" : ` palette="${palette}"`}`,
  query: `${tile === "none" ? "" : `&tile=${tile}`}${palette === "natural" ? "" : `&palette=${palette}`}`,
  render: (id, size) => <Avatar avatar={`gems/${id}`} size={size} tile={tile} palette={palette} motion="always" embedStyles={false} interactive={size > 100} />,
});

const PALETTE_DOTS = GEM_PALETTES.map((key) => ({ key, dots: ["#E5173F", "#1F55E0", "#F7B500"].map((c) => tint(c, key)) }));

const SETS = [
  { set: "brilliant", title: "Brilliant", text: "Cut with dozens of facets that flash one after another." },
  { set: "step", title: "Step cuts", text: "Long, flat facets that step down to the table." },
  { set: "cabochon", title: "Cabochons", text: "Smooth domes, with colour that drifts underneath." },
] as const;

/** All twenty stones. Click one to open it. */
export function GemsGallery() {
  const [tile, setTile] = useState<GemTile>("none");
  const [palette, setPalette] = useState<GemPalette>("natural");
  const pack = useMemo(() => packFor(tile, palette), [tile, palette]);
  const [open, setOpen] = useDialogHash(pack);
  return (
    <>
      <style href="persona-gems" precedence="default">{CSS}</style>
      {SETS.map(({ set, title, text }) => (
        <section key={set} className="moods-set">
          <h2>{title}</h2>
          <p>{text}</p>
          <ul className="moods-grid gems-grid">
            {GEMS.filter((gem) => gem.set === set).map(({ id, name }) => (
              <li key={id}>
                <button type="button" className="moods-face" aria-label={`Open ${name}`} onClick={() => setOpen(id)}>
                  <Avatar avatar={`gems/${id}`} size="100%" tile={tile} palette={palette} embedStyles={false} interactive />
                </button>
                <strong>{name}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
      <FloatingDock
        shapes={GEM_TILES}
        shape={tile}
        onShape={(value) => setTile(value as GemTile)}
        palettes={PALETTE_DOTS}
        palette={palette}
        onPalette={(value) => setPalette(value as GemPalette)}
      />
    </>
  );
}
