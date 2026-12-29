"use client";

import { useMemo, useState } from "react";
import Avatar, { BLOOMS, BLOOM_PALETTES, BLOOM_TILES, buildBloomsStylesheet, bloomTint, type BloomPalette, type BloomTile } from "persona-avatars/blooms";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import FloatingDock from "./floating-dock";
import "./moods-gallery.css";

// One copy for every flower on the page.
const CSS = buildBloomsStylesheet();

const packFor = (tile: BloomTile, palette: BloomPalette): DialogPack => ({
  key: "blooms",
  title: "Blooms",
  page: "/blooms",
  items: BLOOMS.map(({ id, name, colour, note }) => ({ id, name, colour: bloomTint(colour, palette), note })),
  value: (id) => `blooms/${id}`,
  importPath: "persona-avatars/blooms",
  corePath: "persona-avatars/blooms/core",
  renderFn: "renderBloomsSvg",
  jsx: `${tile === "none" ? "" : ` tile="${tile}"`}${palette === "natural" ? "" : ` palette="${palette}"`}`,
  query: `${tile === "none" ? "" : `&tile=${tile}`}${palette === "natural" ? "" : `&palette=${palette}`}`,
  render: (id, size) => <Avatar avatar={`blooms/${id}`} size={size} tile={tile} palette={palette} motion="always" embedStyles={false} interactive={size > 100} />,
});

const PALETTE_DOTS = BLOOM_PALETTES.map((key) => ({ key, dots: ["#E5173F", "#1F55E0", "#F7B500"].map((c) => bloomTint(c, key)) }));

const SETS = [
  { set: "wild", title: "Wild", text: "Single rings of petals round a bright centre." },
  { set: "garden", title: "Garden", text: "Layer on layer, folding in toward the middle." },
  { set: "buddies", title: "Buddies", text: "Flowers with faces, leaves, crowns and little orbiting rings." },
  { set: "elements", title: "Elements", text: "Flowers made of fire, ice, lightning, glass and stars." },
] as const;

/** Every flower. Click one to open it. */
export function BloomsGallery() {
  const [tile, setTile] = useState<BloomTile>("none");
  const [palette, setPalette] = useState<BloomPalette>("natural");
  const pack = useMemo(() => packFor(tile, palette), [tile, palette]);
  const [open, setOpen] = useDialogHash(pack);
  return (
    <>
      <style href="persona-blooms" precedence="default">{CSS}</style>
      {SETS.map(({ set, title, text }) => (
        <section key={set} className="moods-set">
          <h2>{title}</h2>
          <p>{text}</p>
          <ul className="moods-grid blooms-grid">
            {BLOOMS.filter((bloom) => bloom.set === set).map(({ id, name }) => (
              <li key={id}>
                <button type="button" className="moods-face" aria-label={`Open ${name}`} onClick={() => setOpen(id)}>
                  <Avatar avatar={`blooms/${id}`} size="100%" tile={tile} palette={palette} embedStyles={false} interactive />
                </button>
                <strong>{name}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
      <FloatingDock
        shapes={BLOOM_TILES}
        shape={tile}
        onShape={(value) => setTile(value as BloomTile)}
        palettes={PALETTE_DOTS}
        palette={palette}
        onPalette={(value) => setPalette(value as BloomPalette)}
      />
    </>
  );
}
