"use client";

import { useMemo, useState } from "react";
import Avatar, { DOODLES, DOODLE_PALETTES, DOODLE_TILES, buildDoodlesStylesheet, doodleTint, type DoodlePalette, type DoodleTile } from "persona-avatars/doodles";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import FloatingDock from "./floating-dock";
import "./moods-gallery.css";

// One copy for every doodle on the page.
const CSS = buildDoodlesStylesheet();

const packFor = (tile: DoodleTile, palette: DoodlePalette): DialogPack => ({
  key: "doodles",
  title: "Doodles",
  page: "/doodles",
  items: DOODLES.map(({ id, name, colour, note }) => ({ id, name, colour: doodleTint(colour, palette), note })),
  value: (id) => `doodles/${id}`,
  importPath: "persona-avatars/doodles",
  corePath: "persona-avatars/doodles/core",
  renderFn: "renderDoodlesSvg",
  jsx: `${tile === "none" ? "" : ` tile="${tile}"`}${palette === "natural" ? "" : ` palette="${palette}"`}`,
  query: `${tile === "none" ? "" : `&tile=${tile}`}${palette === "natural" ? "" : `&palette=${palette}`}`,
  render: (id, size) => <Avatar avatar={`doodles/${id}`} size={size} tile={tile} palette={palette} motion="always" embedStyles={false} interactive={size > 100} />,
});

const PALETTE_DOTS = DOODLE_PALETTES.map((key) => ({ key, dots: ["#D9402E", "#2F5DA8", "#F2B83A"].map((c) => doodleTint(c, key)) }));

const SETS = [
  { set: "adventurers", title: "Adventurers", text: "A skier, a pirate, a viking, an astronaut, a cowboy and an old sailor." },
  { set: "characters", title: "Characters", text: "A punk, a granny, a chef, a rock star, a flower child and a scientist." },
  { set: "workers", title: "At work", text: "A firefighter, a nurse, a builder, a captain, a painter and a lumberjack." },
  { set: "legends", title: "Legends", text: "A ninja, a wizard, a clown, a DJ, a queen and a knight." },
  { set: "players", title: "Players", text: "A tennis player, a runner, a baller, a striker, a champ, a chess player, a gamer and a yogi." },
  { set: "folk", title: "Folk", text: "A mariachi, a drummer, a maharaja, a hula dancer, a mime, a pharaoh, an archer and Noel." },
] as const;

/** All forty doodles. Click one to open it. */
export function DoodlesGallery() {
  const [tile, setTile] = useState<DoodleTile>("none");
  const [palette, setPalette] = useState<DoodlePalette>("natural");
  const pack = useMemo(() => packFor(tile, palette), [tile, palette]);
  const [open, setOpen] = useDialogHash(pack);
  return (
    <>
      <style href="persona-doodles" precedence="default">{CSS}</style>
      {SETS.map(({ set, title, text }) => (
        <section key={set} className="moods-set">
          <h2>{title}</h2>
          <p>{text}</p>
          <ul className="moods-grid doodles-grid">
            {DOODLES.filter((doodle) => doodle.set === set).map(({ id, name }) => (
              <li key={id}>
                <button type="button" className="moods-face" aria-label={`Open ${name}`} onClick={() => setOpen(id)}>
                  <Avatar avatar={`doodles/${id}`} size="100%" tile={tile} palette={palette} embedStyles={false} interactive />
                </button>
                <strong>{name}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
      <FloatingDock
        shapes={DOODLE_TILES}
        shape={tile}
        onShape={(value) => setTile(value as DoodleTile)}
        palettes={PALETTE_DOTS}
        palette={palette}
        onPalette={(value) => setPalette(value as DoodlePalette)}
      />
    </>
  );
}
