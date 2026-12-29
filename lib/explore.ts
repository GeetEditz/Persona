import { BLIPS, BLIP_STATES, renderBlipSvg } from "persona-avatars/blips/core";
import { BLOOMS, BLOOM_PALETTES, BLOOM_TILES, renderBloomsSvg } from "persona-avatars/blooms/core";
import { DOODLES, DOODLE_PALETTES, DOODLE_TILES, renderDoodlesSvg } from "persona-avatars/doodles/core";
import { GEMS, GEM_PALETTES, GEM_TILES, renderGemsSvg } from "persona-avatars/gems/core";
import { JELLIES, JELLY_PALETTES, JELLY_TILES, renderJelliesSvg } from "persona-avatars/jellies/core";
import { MOODS, MOOD_PALETTES, MOOD_TILES, renderMoodsSvg } from "persona-avatars/moods/core";
import { PLANETS, PLANET_PALETTES, PLANET_TILES, renderPlanetsSvg } from "persona-avatars/planets/core";
import { PRESENCE, renderPresenceSvg } from "persona-avatars/presence/core";

export type PackKey = "doodles" | "jellies" | "blips" | "moods" | "gems" | "blooms" | "planets" | "presence";

export interface Item {
  /** Unique across packs: "doodles/pip". */
  key: string;
  pack: PackKey;
  id: string;
  name: string;
  category: string;
}

/** How to draw one avatar. `style` is a palette, or for Blips a state. */
export interface DrawOptions {
  size: number;
  motion: "always" | "off";
  style?: string;
  tile?: string;
  embed?: boolean;
}

export interface PackDef {
  key: PackKey;
  label: string;
  page: string;
  /** What the strip under the name offers: palettes, or states for Blips. */
  styles: readonly string[];
  styleProp: "palette" | "state" | null;
  tiles: readonly string[];
  items: Item[];
  draw: (item: Item, options: DrawOptions) => string;
}

const title = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const list = (pack: PackKey, defs: readonly { id: string; name?: string; set?: string }[], fallback: string): Item[] =>
  defs.map((d) => ({ key: `${pack}/${d.id}`, pack, id: d.id, name: d.name ?? title(d.id), category: d.set ? title(d.set) : fallback }));

/** The palette and tile options every pack engine shares. */
const common = (item: Item, { size, motion, style, tile, embed }: DrawOptions) => ({ avatar: `${item.pack}/${item.id}`, size, motion, palette: style as never, tile: tile as never, embedStyles: embed ?? false });

export const PACKS: PackDef[] = [
  { key: "doodles", label: "Doodles", page: "/doodles", styles: DOODLE_PALETTES, styleProp: "palette", tiles: DOODLE_TILES, items: list("doodles", DOODLES, "Doodles"), draw: (i, o) => renderDoodlesSvg(common(i, o)) },
  { key: "jellies", label: "Jellies", page: "/jellies", styles: JELLY_PALETTES, styleProp: "palette", tiles: JELLY_TILES, items: list("jellies", JELLIES, "Jellies"), draw: (i, o) => renderJelliesSvg(common(i, o)) },
  { key: "blips", label: "Blips", page: "/blips", styles: BLIP_STATES, styleProp: "state", tiles: [], items: list("blips", BLIPS, "Agents"), draw: (i, o) => renderBlipSvg({ avatar: `blips/${i.id}`, size: o.size, motion: o.motion, state: (o.style ?? "idle") as never, embedStyles: o.embed ?? false }) },
  { key: "moods", label: "Moods", page: "/moods", styles: MOOD_PALETTES, styleProp: "palette", tiles: MOOD_TILES, items: list("moods", MOODS, "Moods"), draw: (i, o) => renderMoodsSvg(common(i, o)) },
  { key: "gems", label: "Gems", page: "/gems", styles: GEM_PALETTES, styleProp: "palette", tiles: GEM_TILES, items: list("gems", GEMS, "Gems"), draw: (i, o) => renderGemsSvg(common(i, o)) },
  { key: "blooms", label: "Blooms", page: "/blooms", styles: BLOOM_PALETTES, styleProp: "palette", tiles: BLOOM_TILES, items: list("blooms", BLOOMS, "Blooms"), draw: (i, o) => renderBloomsSvg(common(i, o)) },
  { key: "planets", label: "Planets", page: "/planets", styles: PLANET_PALETTES, styleProp: "palette", tiles: PLANET_TILES, items: list("planets", PLANETS, "Planets"), draw: (i, o) => renderPlanetsSvg(common(i, o)) },
  { key: "presence", label: "Presence", page: "/presence", styles: [], styleProp: null, tiles: [], items: list("presence", PRESENCE, "Presence"), draw: (i, o) => renderPresenceSvg({ avatar: `presence/${i.id}`, size: o.size, motion: o.motion, embedStyles: o.embed ?? false }) },
];

export const PACK_BY_KEY = Object.fromEntries(PACKS.map((p) => [p.key, p])) as Record<PackKey, PackDef>;
export const ALL_ITEMS: Item[] = PACKS.flatMap((p) => p.items);
export const ITEM_BY_KEY = new Map(ALL_ITEMS.map((i) => [i.key, i]));

/** The JSX a developer would paste. */
export function snippet(item: Item, style: string | undefined, tile: string | undefined) {
  const pack = PACK_BY_KEY[item.pack];
  const props = [`avatar="${item.pack}/${item.id}"`];
  if (style && pack.styleProp && style !== pack.styles[0]) props.push(`${pack.styleProp}="${style}"`);
  if (tile && pack.tiles.length && tile !== pack.tiles[0]) props.push(`tile="${tile}"`);
  return `import Avatar from "persona-avatars/${item.pack}";\n\n<Avatar ${props.join(" ")} />`;
}

/** The same avatar through the image API. */
export function imagePath(item: Item, style: string | undefined, tile: string | undefined) {
  const pack = PACK_BY_KEY[item.pack];
  const q = new URLSearchParams({ avatar: `${item.pack}/${item.id}` });
  if (style && pack.styleProp === "palette" && style !== pack.styles[0]) q.set("palette", style);
  if (tile && pack.tiles.length && tile !== pack.tiles[0]) q.set("tile", tile);
  return `/api/avatar?${q}`;
}
