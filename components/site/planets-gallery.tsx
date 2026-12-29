"use client";

import { useMemo, useState } from "react";
import Avatar, { PLANETS, PLANET_PALETTES, PLANET_TILES, buildPlanetsStylesheet, planetTint, type PlanetPalette, type PlanetTile } from "persona-avatars/planets";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import FloatingDock from "./floating-dock";
import "./moods-gallery.css";

// One copy for every planet on the page.
const CSS = buildPlanetsStylesheet();

const packFor = (tile: PlanetTile, palette: PlanetPalette): DialogPack => ({
  key: "planets",
  title: "Planets",
  page: "/planets",
  items: PLANETS.map(({ id, name, colour, note }) => ({ id, name, colour: planetTint(colour, palette), note })),
  value: (id) => `planets/${id}`,
  importPath: "persona-avatars/planets",
  corePath: "persona-avatars/planets/core",
  renderFn: "renderPlanetsSvg",
  jsx: `${tile === "none" ? "" : ` tile="${tile}"`}${palette === "natural" ? "" : ` palette="${palette}"`}`,
  query: `${tile === "none" ? "" : `&tile=${tile}`}${palette === "natural" ? "" : `&palette=${palette}`}`,
  render: (id, size) => <Avatar avatar={`planets/${id}`} size={size} tile={tile} palette={palette} motion="always" embedStyles={false} interactive={size > 100} />,
});

const PALETTE_DOTS = PLANET_PALETTES.map((key) => ({ key, dots: ["#E5173F", "#1F55E0", "#F7B500"].map((c) => planetTint(c, key)) }));

const SETS = [
  { set: "giants", title: "Giants", text: "Gas worlds in bands, with storms and rings." },
  { set: "oceans", title: "Oceans and ice", text: "Water, cloud and frost." },
  { set: "embers", title: "Embers and dust", text: "Lava, sand and dark rock." },
  { set: "strange", title: "Strange", text: "Worlds in colours that should not exist." },
] as const;

/** All twenty worlds. Click one to open it. */
export function PlanetsGallery() {
  const [tile, setTile] = useState<PlanetTile>("none");
  const [palette, setPalette] = useState<PlanetPalette>("natural");
  const pack = useMemo(() => packFor(tile, palette), [tile, palette]);
  const [open, setOpen] = useDialogHash(pack);
  return (
    <>
      <style href="persona-planets" precedence="default">{CSS}</style>
      {SETS.map(({ set, title, text }) => (
        <section key={set} className="moods-set">
          <h2>{title}</h2>
          <p>{text}</p>
          <ul className="moods-grid planets-grid">
            {PLANETS.filter((planet) => planet.set === set).map(({ id, name }) => (
              <li key={id}>
                <button type="button" className="moods-face" aria-label={`Open ${name}`} onClick={() => setOpen(id)}>
                  <Avatar avatar={`planets/${id}`} size="100%" tile={tile} palette={palette} embedStyles={false} interactive />
                </button>
                <strong>{name}</strong>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
      <FloatingDock
        shapes={PLANET_TILES}
        shape={tile}
        onShape={(value) => setTile(value as PlanetTile)}
        palettes={PALETTE_DOTS}
        palette={palette}
        onPalette={(value) => setPalette(value as PlanetPalette)}
      />
    </>
  );
}
