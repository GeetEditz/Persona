"use client";

import { useMemo, useState } from "react";
import Avatar, { JELLIES, JELLY_PALETTES, JELLY_TILES, buildJelliesStylesheet, jellyTint, type JellyPalette, type JellyTile } from "persona-avatars/jellies";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import FloatingDock from "./floating-dock";
import "./moods-gallery.css";

// One copy for every jelly on the page.
const CSS = buildJelliesStylesheet();

const packFor = (tile: JellyTile, palette: JellyPalette): DialogPack => ({
  key: "jellies",
  title: "Jellies",
  page: "/jellies",
  items: JELLIES.map(({ id, name, colour, note }) => ({ id, name, colour: jellyTint(colour, palette), note })),
  value: (id) => `jellies/${id}`,
  importPath: "persona-avatars/jellies",
  corePath: "persona-avatars/jellies/core",
  renderFn: "renderJelliesSvg",
  jsx: `${tile === "none" ? "" : ` tile="${tile}"`}${palette === "natural" ? "" : ` palette="${palette}"`}`,
  query: `${tile === "none" ? "" : `&tile=${tile}`}${palette === "natural" ? "" : `&palette=${palette}`}`,
  render: (id, size) => <Avatar avatar={`jellies/${id}`} size={size} tile={tile} palette={palette} motion="always" embedStyles={false} interactive={size > 100} />,
});

const PALETTE_DOTS = JELLY_PALETTES.map((key) => ({ key, dots: ["#FF4A2E", "#3A4BFF", "#3DDC5A"].map((c) => jellyTint(c, key)) }));

const SETS = [
  { set: "play", title: "Play", text: "Caps, ears, crowns and a sprout: the ones with a bit of attitude." },
  { set: "work", title: "Work", text: "Each one carries a tool: a shield, a calendar, a bulb, a magnifier." },
] as const;

/** All twelve jellies. Click one to open it. */
export function JelliesGallery() {
  const [tile, setTile] = useState<JellyTile>("none");
  const [palette, setPalette] = useState<JellyPalette>("natural");
  const pack = useMemo(() => packFor(tile, palette), [tile, palette]);
  const [open, setOpen] = useDialogHash(pack);
  return (
    <>
      <style href="persona-jellies" precedence="default">{CSS}</style>
      {SETS.map(({ set, title, text }) => (
        <section key={set} className="moods-set">
          <h2>{title}</h2>
          <p>{text}</p>
          <ul className="moods-grid jellies-grid">
            {JELLIES.filter((jelly) => jelly.set === set).map(({ id, name }) => (
              <li key={id}>
                <button type="button" className="moods-face" aria-label={`Open ${name}`} onClick={() => setOpen(id)}>
                  <Avatar avatar={`jellies/${id}`} size="100%" tile={tile} palette={palette} embedStyles={false} interactive />
                </button>
                <strong>{name}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
      <FloatingDock
        shapes={JELLY_TILES}
        shape={tile}
        onShape={(value) => setTile(value as JellyTile)}
        palettes={PALETTE_DOTS}
        palette={palette}
        onPalette={(value) => setPalette(value as JellyPalette)}
      />
    </>
  );
}
