"use client";

import { useMemo, useState } from "react";
import Avatar, { MOODS, MOOD_PALETTES, MOOD_TILES, buildMoodsStylesheet, recolour, type MoodPalette, type MoodTile } from "persona-avatars/moods";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import FloatingDock from "./floating-dock";
import "./moods-gallery.css";

// One copy for every face on the page.
const CSS = buildMoodsStylesheet();

const packFor = (tile: MoodTile, palette: MoodPalette): DialogPack => ({
  key: "moods",
  title: "Moods",
  page: "/moods",
  items: MOODS.map(({ id, name, colour }) => ({ id, name, colour: recolour(colour, palette), note: `A bold, moving face for "${name.toLowerCase()}".` })),
  value: (id) => `moods/${id}`,
  importPath: "persona-avatars/moods",
  corePath: "persona-avatars/moods/core",
  renderFn: "renderMoodsSvg",
  jsx: `${tile === "auto" ? "" : ` tile="${tile}"`}${palette === "vivid" ? "" : ` palette="${palette}"`}`,
  query: `${tile === "auto" ? "" : `&tile=${tile}`}${palette === "vivid" ? "" : `&palette=${palette}`}`,
  render: (id, size) => <Avatar avatar={`moods/${id}`} size={size} tile={tile} palette={palette} motion="always" embedStyles={false} interactive={size > 100} />,
});

const PALETTE_DOTS = MOOD_PALETTES.map((key) => ({ key, dots: ["#F2553F", "#2D5CE0", "#F2BF2A"].map((c) => recolour(c, key)) }));

const SETS = [
  { set: "tiles", title: "Tiles", text: "Round and rounded, with big, simple faces." },
  { set: "shapes", title: "Shapes", text: "Diamonds, triangles, hexagons and pills, in louder colours." },
  { set: "squares", title: "Squares", text: "True squares, with boxy eyes and heavy brows." },
  { set: "critters", title: "Critters", text: "No tile at all: the creature is the shape, with a pair of googly eyes." },
] as const;

/** Both sets. Click one to open it. */
export function MoodsGallery() {
  const [tile, setTile] = useState<MoodTile>("auto");
  const [palette, setPalette] = useState<MoodPalette>("vivid");
  const pack = useMemo(() => packFor(tile, palette), [tile, palette]);
  const [open, setOpen] = useDialogHash(pack);
  return (
    <>
      <style href="persona-moods" precedence="default">{CSS}</style>
      {SETS.map(({ set, title, text }) => (
        <section key={set} className="moods-set">
          <h2>{title}</h2>
          <p>{text}</p>
          <ul className="moods-grid">
            {MOODS.filter((mood) => mood.set === set).map(({ id, name }) => (
              <li key={id}>
                <button type="button" className="moods-face" aria-label={`Open ${name}`} onClick={() => setOpen(id)}>
                  <Avatar avatar={`moods/${id}`} size="100%" tile={tile} palette={palette} embedStyles={false} interactive />
                </button>
                <strong>{name}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
      <FloatingDock
        shapes={MOOD_TILES}
        shape={tile}
        onShape={(value) => setTile(value as MoodTile)}
        palettes={PALETTE_DOTS}
        palette={palette}
        onPalette={(value) => setPalette(value as MoodPalette)}
      />
    </>
  );
}
