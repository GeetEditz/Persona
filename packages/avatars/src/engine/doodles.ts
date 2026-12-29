/**
 * Doodles: crayon-drawn characters. Flat oil-pastel colour with a waxy, broken texture, rough edges, thick black
 * marker strokes, big round noses and rosy cheeks, each dressed for somewhere: a ski slope, a pirate ship, a space
 * walk. They are animated the way hand-drawn film is: the outline "boils" (it is drawn again a few times a second with
 * a slightly different wobble), the head sways and nods, the eyes blink, and something small floats nearby.
 * Plain SVG and CSS, so it needs no script and no client component to draw.
 *
 * The boil is three copies of the drawing, each through its own crayon filter, shown one after another by CSS. That
 * keeps it CSS-only (so reduced motion can switch it off) and lets a PNG show the first frame.
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { hashSeed, rendezvous } from "./hash.js";
import { mix, shade, tone } from "./tone.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

export const DOODLE_PALETTES = ["natural", "soft", "deep", "mono"] as const;
export type DoodlePalette = (typeof DOODLE_PALETTES)[number];
export const DOODLE_TILES = ["none", "circle", "squircle", "square"] as const;
export type DoodleTile = (typeof DOODLE_TILES)[number];
/** The colour a doodle wears in a palette: natural is as drawn. */
export const doodleTint = (hex: string, palette: DoodlePalette): string => tone(hex, palette);

type Brow = "happy" | "angry" | "worry" | "flat" | "up";
type Mouth = "grin" | "smile" | "o" | "frown" | "smirk" | "tongue";
interface DoodleDef {
  id: string; name: string; set: "adventurers" | "characters" | "workers" | "legends" | "players" | "folk"; colour: string; note: string;
  skin: string; top: string; brow: Brow; mouth: Mouth; eyes?: "dots" | "white" | "closed";
}

export const DOODLES: readonly DoodleDef[] = [
  { id: "pip", name: "Pip", set: "adventurers", colour: "#F07A2A", note: "A skier in a bobble hat, with goggles pushed up and snow falling.", skin: "#EE8A66", top: "#D9402E", brow: "happy", mouth: "grin" },
  { id: "barnacle", name: "Barnacle", set: "adventurers", colour: "#D9402E", note: "A pirate in a spotted bandana and an eyepatch, with a gold tooth.", skin: "#E5714C", top: "#F1E8D6", brow: "angry", mouth: "grin" },
  { id: "tusk", name: "Tusk", set: "adventurers", colour: "#C8501F", note: "A viking in a horned helmet with a braided red beard.", skin: "#EE9A72", top: "#3A6FB0", brow: "angry", mouth: "grin" },
  { id: "nova", name: "Nova", set: "adventurers", colour: "#F2842E", note: "An astronaut in a white helmet with a bright orange suit.", skin: "#C67A4E", top: "#F2842E", brow: "up", mouth: "o", eyes: "white" },
  { id: "rodeo", name: "Rodeo", set: "adventurers", colour: "#B7793E", note: "A cowboy in a wide hat and a red bandana, squinting at the sun.", skin: "#E58A5C", top: "#4A7FB8", brow: "flat", mouth: "smirk" },
  { id: "fisher", name: "Fisher", set: "adventurers", colour: "#F2C230", note: "An old sailor in a yellow rain hat with a big white beard.", skin: "#E9806A", top: "#26304A", brow: "worry", mouth: "smile", eyes: "white" },
  { id: "ziggy", name: "Ziggy", set: "characters", colour: "#F0408A", note: "A punk with a hot pink mohawk, dark glasses and studs.", skin: "#A9623D", top: "#3A3A52", brow: "angry", mouth: "tongue" },
  { id: "buttons", name: "Buttons", set: "characters", colour: "#A58AD8", note: "A granny with silver curls, cat-eye glasses and pearls.", skin: "#F0A07E", top: "#A58AD8", brow: "up", mouth: "smile" },
  { id: "gus", name: "Gus", set: "characters", colour: "#FBFAF5", note: "A chef in a tall hat with a very large moustache.", skin: "#E0804F", top: "#FBFAF5", brow: "happy", mouth: "grin" },
  { id: "rocky", name: "Rocky", set: "characters", colour: "#1B1B22", note: "A rock star with long black hair and pink star glasses.", skin: "#F0A07A", top: "#34303F", brow: "angry", mouth: "tongue" },
  { id: "daisy", name: "Daisy", set: "characters", colour: "#F58AB4", note: "A flower child in a crown of blooms and golden hoop earrings.", skin: "#8F5233", top: "#F2B83A", brow: "happy", mouth: "smile" },
  { id: "doc", name: "Doc", set: "characters", colour: "#7CB6E8", note: "A scientist with wild white hair, big glasses and a few bubbles.", skin: "#F3A57F", top: "#FBFAF5", brow: "up", mouth: "o" },
  { id: "sparky", name: "Sparky", set: "workers", colour: "#D9402E", note: "A firefighter in a red helmet, with a smudge of soot.", skin: "#E5714C", top: "#F2C230", brow: "up", mouth: "grin" },
  { id: "joy", name: "Joy", set: "workers", colour: "#7CC8D8", note: "A nurse in a white cap with a stethoscope.", skin: "#9A5E3A", top: "#7CC8D8", brow: "happy", mouth: "smile" },
  { id: "bolt", name: "Bolt", set: "workers", colour: "#F2C230", note: "A builder in a yellow hard hat and a high-vis vest.", skin: "#D98B5F", top: "#6B7380", brow: "flat", mouth: "smirk" },
  { id: "skye", name: "Skye", set: "workers", colour: "#26304A", note: "A captain in a peaked cap and gold aviator glasses.", skin: "#C98458", top: "#26304A", brow: "flat", mouth: "smirk" },
  { id: "mimi", name: "Mimi", set: "workers", colour: "#D9402E", note: "A painter in a red beret and a smock covered in paint.", skin: "#F2A582", top: "#F2E6D0", brow: "happy", mouth: "smile" },
  { id: "lumi", name: "Lumi", set: "workers", colour: "#4F7A4C", note: "A lumberjack in a flannel shirt and a big brown beard.", skin: "#E58A5C", top: "#C03A2B", brow: "flat", mouth: "grin" },
  { id: "kage", name: "Kage", set: "legends", colour: "#2E2A3A", note: "A ninja in a black hood with a red headband.", skin: "#E5A27A", top: "#34303F", brow: "angry", mouth: "smirk" },
  { id: "merlin", name: "Merlin", set: "legends", colour: "#5A3AA8", note: "A wizard in a starry hat with a very long beard.", skin: "#F3A57F", top: "#5A3AA8", brow: "up", mouth: "smile", eyes: "white" },
  { id: "pop", name: "Pop", set: "legends", colour: "#F0408A", note: "A clown with a rainbow wig and a big red nose.", skin: "#F6E3D6", top: "#5AA8F0", brow: "up", mouth: "grin" },
  { id: "spin", name: "Spin", set: "legends", colour: "#F2B83A", note: "A DJ in a cap, big headphones and a gold chain.", skin: "#8A5233", top: "#E8553A", brow: "happy", mouth: "grin" },
  { id: "regina", name: "Regina", set: "legends", colour: "#F2B83A", note: "A queen in a golden crown and a fur collar.", skin: "#B6764B", top: "#7B3FB0", brow: "happy", mouth: "smile" },
  { id: "dent", name: "Sir Dent", set: "legends", colour: "#AEB6C4", note: "A knight in a plumed helmet and a red tabard.", skin: "#E9A07A", top: "#AEB6C4", brow: "worry", mouth: "grin" },
  { id: "ace", name: "Ace", set: "players", colour: "#58A64A", note: "A tennis player in a visor, with a ball in the air.", skin: "#F0A07E", top: "#F2C230", brow: "happy", mouth: "grin" },
  { id: "dash", name: "Dash", set: "players", colour: "#D9402E", note: "A runner in a red headband and a race bib, out of breath.", skin: "#C98458", top: "#5AA8F0", brow: "flat", mouth: "o" },
  { id: "hoops", name: "Hoops", set: "players", colour: "#F07A2A", note: "A basketball player in an orange headband and jersey.", skin: "#7A4A2E", top: "#F07A2A", brow: "up", mouth: "grin" },
  { id: "kicker", name: "Kicker", set: "players", colour: "#D9402E", note: "A striker in a striped shirt, with a plaster on the cheek.", skin: "#E58A5C", top: "#D9402E", brow: "up", mouth: "grin" },
  { id: "champ", name: "Champ", set: "players", colour: "#F2B83A", note: "A winner in a laurel wreath and a gold medal.", skin: "#B6764B", top: "#F4F4F6", brow: "happy", mouth: "grin" },
  { id: "gambit", name: "Gambit", set: "players", colour: "#C9B28A", note: "A chess player in thick glasses, a bow tie and an argyle vest.", skin: "#F3B391", top: "#C9B28A", brow: "up", mouth: "smirk" },
  { id: "pixel", name: "Pixel", set: "players", colour: "#35D0D8", note: "A gamer in a headset and a teal hoodie.", skin: "#F0A07A", top: "#2FB8A8", brow: "flat", mouth: "tongue" },
  { id: "yogi", name: "Yogi", set: "players", colour: "#8A6BD0", note: "A calm yogi with a topknot, a headband and closed eyes.", skin: "#C98458", top: "#8A6BD0", brow: "happy", mouth: "smile", eyes: "closed" },
  { id: "paco", name: "Paco", set: "folk", colour: "#E8C36A", note: "A mariachi in a huge sombrero with a big moustache.", skin: "#D98B5F", top: "#34303F", brow: "happy", mouth: "grin" },
  { id: "taiko", name: "Taiko", set: "folk", colour: "#2F4A8A", note: "A drummer in a white headband and a navy festival coat.", skin: "#F2C4A0", top: "#2F4A8A", brow: "angry", mouth: "grin" },
  { id: "raj", name: "Raj", set: "folk", colour: "#D9306A", note: "A maharaja in a jewelled turban with a curled moustache.", skin: "#A9623D", top: "#F2B83A", brow: "up", mouth: "smile" },
  { id: "aloha", name: "Aloha", set: "folk", colour: "#E8403A", note: "A hula dancer with a hibiscus in her hair and a flower lei.", skin: "#C98458", top: "#2FB8A8", brow: "happy", mouth: "smile" },
  { id: "mime", name: "Mime", set: "folk", colour: "#26262E", note: "A mime in a black beret and a striped top, with one tear.", skin: "#F7F0EA", top: "#F4F4F6", brow: "worry", mouth: "frown" },
  { id: "ramses", name: "Ramses", set: "folk", colour: "#2F5DA8", note: "A pharaoh in a gold and blue headdress and a bead collar.", skin: "#B6764B", top: "#F4F1EA", brow: "flat", mouth: "smirk" },
  { id: "hood", name: "Hood", set: "folk", colour: "#4F7A4C", note: "An archer in a green hat with a red feather.", skin: "#F0A07E", top: "#58A64A", brow: "happy", mouth: "smirk" },
  { id: "noel", name: "Noel", set: "folk", colour: "#D9402E", note: "A jolly man in a red hat with a long white beard.", skin: "#F0A07E", top: "#D9402E", brow: "happy", mouth: "grin" },
];
export type DoodleId = (typeof DOODLES)[number]["id"];

export interface DoodlesOptions {
  /** Seed: the same name always gives the same doodle. */
  name?: string;
  /** Pin one: "doodles/pip" or "pip". */
  avatar?: `doodles/${string}` | (string & {});
  motion?: AvatarMotion;
  /** Set the doodle on a paper tile. The default is none: just the drawing. */
  tile?: DoodleTile;
  /** Wear a different set of colours. */
  palette?: DoodlePalette;
  /** Accessible name; `true` uses the name or the doodle's. */
  title?: boolean | string;
}
export interface RenderDoodlesOptions extends DoodlesOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/doodles.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

export function resolveDoodle({ name, avatar }: DoodlesOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("doodles/", "");
  const pinned = DOODLES.find((d) => d.id === wanted);
  const seed = name?.trim() || BRAND.name;
  const doodle = pinned ?? DOODLES.find((d) => d.id === rendezvous(seed, "doodles", Object.fromEntries(DOODLES.map((x) => [x.id, 1]))))!;
  return { ...doodle, seed };
}

const INK = "#1B1B22";
const star = (x: number, y: number, s: number, fill: string) =>
  `<path d="M${x} ${y - s}Q${x + s * 0.2} ${y - s * 0.2} ${x + s} ${y}Q${x + s * 0.2} ${y + s * 0.2} ${x} ${y + s}Q${x - s * 0.2} ${y + s * 0.2} ${x - s} ${y}Q${x - s * 0.2} ${y - s * 0.2} ${x} ${y - s}Z" fill="${fill}"/>`;
const dots = (list: number[][], fill: string, r?: number) => list.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr ?? r}" fill="${fill}"/>`).join("");
const flower = (x: number, y: number, petal: string, core: string, r = 4.6) =>
  `<g>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + r * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(y + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="${(r * 0.85).toFixed(1)}" fill="${petal}"/>`).join("")}<circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="${core}"/></g>`;

interface Gear { back?: string; face?: string; over?: string; body?: string; extra?: string; nose?: string; hide?: ("nose" | "mouth" | "cheeks")[] }
interface Ctx { t: (hex: string) => string; clip: string; skin: string }

const GEAR: Record<string, (c: Ctx) => Gear> = {
  pip: ({ t, clip }) => ({
    over: `<path d="M44 58C40 22 120 22 116 58Z" fill="${t("#F07A2A")}"/><path d="M62 34C70 28 90 28 98 34" stroke="${t("#F8B070")}" stroke-width="3" stroke-linecap="round" fill="none"/>` +
      `<rect x="42" y="50" width="76" height="14" rx="7" fill="${t("#E26418")}"/><circle cx="80" cy="21" r="10" fill="#FFFFFF"/>` +
      `<rect x="54" y="36" width="52" height="19" rx="9.5" fill="${t("#5AA8F0")}" stroke="#F5F5F5" stroke-width="5"/><path d="M62 44Q70 40 80 42" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
    body: `<path d="M54 118Q80 130 106 118L108 134Q80 146 52 134Z" fill="#F6F4F0"/><path d="M80 134L80 152" stroke="${t("#F2C230")}" stroke-width="4" stroke-linecap="round"/><g ${clip} stroke="${t("#F2C230")}" stroke-width="5"><path d="M30 144H130"/></g>`,
    extra: dots([[126, 38, 4], [140, 56, 3], [22, 50, 3.6], [134, 24, 3]], "#FFFFFF") + `<path d="M120 52L120 62M115 57L125 57" stroke="${t("#A9CFF0")}" stroke-width="2.2" stroke-linecap="round"/>`,
  }),
  barnacle: ({ t, clip }) => ({
    face: `<path d="M44 94C48 122 112 122 116 94C106 110 54 110 44 94Z" fill="${t("#2B1A14")}"/>`,
    over: `<path d="M42 62C42 30 118 30 118 62C100 54 60 54 42 62Z" fill="${t("#D9402E")}"/>${dots([[56, 46, 2.6], [72, 40, 2.6], [90, 40, 2.6], [104, 46, 2.6], [80, 48, 2.2]], "#FFFFFF")}` +
      `<path d="M112 54L134 50L128 64L136 70L116 66Z" fill="${t("#D9402E")}"/>` +
      `<ellipse cx="66" cy="82" rx="10" ry="9" fill="${INK}"/><path d="M44 66L58 77M75 76L116 62" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<circle cx="42" cy="98" r="6" fill="none" stroke="${t("#F2B83A")}" stroke-width="3.4"/><rect x="87" y="104" width="4.6" height="5.4" rx="1" fill="${t("#F2B83A")}"/>`,
    body: `<g ${clip} stroke="${t("#26304A")}" stroke-width="5.5"><path d="M20 128H140M20 140H140"/></g><path d="M54 118L80 138L106 118" stroke="${t("#D9402E")}" stroke-width="6" stroke-linecap="round" fill="none"/>`,
    extra: star(128, 40, 6, t("#F2B83A")) + star(140, 58, 4, "#FFFFFF"),
  }),
  tusk: ({ t }) => ({
    back: `<path d="M42 80C40 38 120 38 118 80L124 118L104 100L56 100L36 118Z" fill="${t("#C8501F")}"/>`,
    face: `<path d="M44 90C46 124 114 124 116 90C108 104 52 104 44 90Z" fill="${t("#C8501F")}"/>` + [[58, 116], [58, 126], [58, 136], [102, 116], [102, 126], [102, 136]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="5.4" fill="${t("#C8501F")}"/>`).join("") + dots([[58, 143, 4], [102, 143, 4]], t("#F2B83A")),
    over: `<path d="M46 40C30 38 24 20 30 8C34 22 44 28 54 32Z" fill="${t("#F2E6CC")}"/><path d="M114 40C130 38 136 20 130 8C126 22 116 28 106 32Z" fill="${t("#F2E6CC")}"/>` +
      `<path d="M44 64C42 28 118 28 116 64Z" fill="${t("#8E96A3")}"/><path d="M42 56H118V66H42Z" fill="${t("#6B7380")}"/>${dots([[56, 61], [72, 61], [88, 61], [104, 61]], t("#D9DEE6"), 2.4)}<path d="M80 30V56" stroke="${t("#6B7380")}" stroke-width="4"/>`,
    body: `${dots([[44, 128, 11], [62, 124, 11], [80, 126, 11], [98, 124, 11], [116, 128, 11]], t("#EFE4CE"))}`,
    extra: star(130, 46, 5, t("#7CB6E8")) + star(26, 56, 4, t("#F2B83A")),
  }),
  nova: ({ t }) => ({
    back: `<path d="M26 80C24 22 136 22 134 80C134 114 110 128 80 128C50 128 26 114 26 80Z" fill="${t("#F2F2F6")}"/><path d="M42 36C62 26 98 26 118 36" stroke="${t("#F07A2A")}" stroke-width="7" stroke-linecap="round" fill="none"/>` +
      `<path d="M112 30L124 12" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><circle cx="125" cy="11" r="4.6" fill="${t("#D9402E")}"/><circle cx="38" cy="70" r="5.5" fill="${t("#5AA8F0")}"/>`,
    over: `<path d="M44 74C44 46 116 46 116 74C116 100 100 116 80 116C60 116 44 100 44 74Z" fill="none" stroke="${INK}" stroke-width="7"/><path d="M52 58Q62 50 74 49" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" fill="none"/>`,
    body: `<path d="M50 120Q80 134 110 120L112 134Q80 148 48 134Z" fill="${t("#C9CED8")}"/><circle cx="64" cy="146" r="4" fill="${t("#D9402E")}"/><circle cx="96" cy="146" r="4" fill="${t("#F2F2F6")}"/>`,
    extra: star(134, 52, 6, t("#F2C230")) + star(144, 78, 3.6, "#FFFFFF") + star(22, 36, 5, t("#7CB6E8")),
  }),
  rodeo: ({ t }) => ({
    face: dots([[58, 104], [64, 108], [72, 110], [80, 112], [88, 110], [96, 108], [102, 104], [54, 98], [106, 98]], t("#7A4A30"), 1.4),
    over: `<path d="M52 60C50 24 66 18 80 24C94 18 110 24 108 60Z" fill="${t("#B7793E")}"/><path d="M52 52Q80 62 108 52L108 59Q80 68 52 59Z" fill="${t("#4A2E1E")}"/><path d="M20 50Q80 76 140 50Q134 68 80 70Q26 68 20 50Z" fill="${t("#9E6330")}"/>` +
      `<path d="M64 30Q80 24 96 30" stroke="${t("#D9A45E")}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    body: `<path d="M52 118L108 118L80 150Z" fill="${t("#D9402E")}"/>${dots([[70, 126], [90, 126], [80, 136], [80, 120]], "#FFFFFF", 2.4)}`,
    extra: star(132, 44, 6, t("#F2B83A")) + star(142, 62, 3.6, t("#E8553A")),
  }),
  fisher: ({ t }) => ({
    face: `<path d="M44 90C46 128 114 128 116 90C108 108 52 108 44 90Z" fill="#F4F4F6"/><path d="M62 98C66 90 76 90 80 96C84 90 94 90 98 98C92 102 86 100 80 98C74 100 68 102 62 98Z" fill="#F4F4F6"/>`,
    over: `<path d="M44 52C40 14 120 14 116 52Z" fill="${t("#F2C230")}"/><path d="M28 50Q80 64 132 50L138 58Q80 74 22 58Z" fill="${t("#E0AE1E")}"/><path d="M44 44Q80 55 116 44L116 52Q80 63 44 52Z" fill="${t("#26304A")}"/>`,
    body: `${dots([[80, 130], [80, 142]], t("#F2C230"), 3.6)}<path d="M80 122V152" stroke="${t("#1A2238")}" stroke-width="2.6"/>`,
    extra: `<g fill="${t("#8FD0F2")}">${[[124, 36], [138, 54], [22, 46], [132, 70]].map(([x, y]) => `<path d="M${x} ${y - 6}C${x - 5} ${y + 1} ${x - 4} ${y + 6} ${x} ${y + 6}C${x + 4} ${y + 6} ${x + 5} ${y + 1} ${x} ${y - 6}Z"/>`).join("")}</g>`,
  }),
  ziggy: ({ t }) => ({
    back: `<path d="M62 48L58 18L70 36L76 6L84 34L92 10L98 36L108 20L102 50Z" fill="${t("#F0408A")}"/>`,
    face: `<path d="M46 68C46 50 60 40 80 40C100 40 114 50 114 68C104 54 56 54 46 68Z" fill="${t("#3A2A5A")}"/>`,
    over: `<rect x="52" y="73" width="26" height="17" rx="6" fill="${INK}"/><rect x="82" y="73" width="26" height="17" rx="6" fill="${INK}"/><path d="M78 79H82" stroke="${INK}" stroke-width="3.6"/><path d="M58 78L66 76M88 78L96 76" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="88" cy="97" r="3.4" fill="none" stroke="${t("#F2B83A")}" stroke-width="2"/>` + dots([[40, 84], [40, 92], [41, 100]], t("#F2B83A"), 2.2),
    body: `<path d="M52 119Q80 132 108 119" stroke="${t("#C9CED8")}" stroke-width="7" stroke-linecap="round" fill="none" stroke-dasharray="1 9"/><path d="M62 134L98 134" stroke="${t("#F0408A")}" stroke-width="5" stroke-linecap="round"/>`,
    extra: star(130, 44, 6, t("#F2C230")) + star(142, 64, 4, t("#F0408A")) + star(22, 50, 4, t("#7CB6E8")),
  }),
  buttons: ({ t }) => ({
    back: dots([[48, 60, 13], [62, 44, 14], [80, 38, 15], [98, 44, 14], [112, 60, 13], [42, 78, 9], [118, 78, 9]], t("#D5D9E2")) + dots([[56, 52, 3], [76, 44, 3], [96, 50, 3], [108, 62, 3]], "#F6F7FA"),
    face: dots([[56, 54, 7], [70, 48, 8], [88, 48, 8], [104, 56, 7]], t("#D5D9E2")),
    over: `<path d="M50 80C50 70 72 69 75 80C75 90 52 91 50 80Z" fill="#FFFFFF" fill-opacity=".4" stroke="${t("#A83A8A")}" stroke-width="3.6"/><path d="M110 80C110 70 88 69 85 80C85 90 108 91 110 80Z" fill="#FFFFFF" fill-opacity=".4" stroke="${t("#A83A8A")}" stroke-width="3.6"/><path d="M75 79Q80 76 85 79M50 78L44 72M110 78L116 72" stroke="${t("#A83A8A")}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
    body: dots([[60, 124], [68, 130], [76, 134], [84, 134], [92, 130], [100, 124]], "#FFFFFF", 3.6) + dots([[80, 146]], t("#6A4FA8"), 2.4),
    extra: `<path d="M126 48C122 40 132 36 134 44C136 36 146 40 142 48C140 54 134 58 134 58C134 58 128 54 126 48Z" fill="${t("#F58AB4")}"/>` + star(24, 52, 5, t("#F2B83A")),
  }),
  gus: ({ t }) => ({
    over: `${dots([[60, 38, 13], [80, 30, 15], [100, 38, 13]], "#FFFFFF")}<path d="M52 44H108L106 62H54Z" fill="#FFFFFF"/><path d="M54 56H106M68 34V48M92 34V48" stroke="${t("#D9CFB8")}" stroke-width="2.6" stroke-linecap="round" fill="none"/>` +
      `<path d="M58 98C58 88 72 86 80 94C88 86 102 88 102 98C96 102 88 100 80 97C72 100 64 102 58 98Z" fill="${t("#3A2418")}"/><path d="M58 98C52 96 50 90 54 87M102 98C108 96 110 90 106 87" stroke="${t("#3A2418")}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`,
    body: `<path d="M80 120V152" stroke="${t("#D9CFB8")}" stroke-width="2.6"/>${dots([[70, 132], [70, 144], [90, 132], [90, 144]], INK, 2.6)}<path d="M62 118Q80 128 98 118L96 126Q80 134 64 126Z" fill="${t("#D9402E")}"/>`,
    extra: [0, 11, 22].map((o) => `<path d="M${122 + o} 54Q${116 + o} 48 ${122 + o} 42Q${128 + o} 36 ${122 + o} 30" stroke="${t("#C4C9D4")}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`).join(""),
  }),
  rocky: ({ t }) => ({
    back: `<path d="M40 80C36 30 124 30 120 80L130 138L108 130L104 84L56 84L52 130L30 138Z" fill="#2E2A3A"/>`,
    face: `<path d="M48 70C48 50 62 40 80 40C98 40 112 50 112 70C102 56 58 56 48 70Z" fill="#2E2A3A"/>`,
    over: `<path d="M42 60C60 50 100 50 118 60L118 70C100 62 60 62 42 70Z" fill="${t("#D9402E")}"/><path d="M116 58L134 52L130 66L138 70L118 68Z" fill="${t("#D9402E")}"/>` +
      `${[66, 94].map((x) => `<path d="M${x} 70L${x + 4} 80L${x + 14} 81L${x + 6} 88L${x + 9} 98L${x} 92L${x - 9} 98L${x - 6} 88L${x - 14} 81L${x - 4} 80Z" fill="${t("#F58AB4")}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`).join("")}<path d="M76 82H84" stroke="${INK}" stroke-width="3.4"/>`,
    body: `<path d="M24 152C26 130 46 120 66 118L80 138L94 118C114 120 134 130 136 152Z" fill="#34303F"/><path d="M66 118L80 140L94 118Z" fill="#FFFFFF"/>${star(80, 138, 5, t("#D9402E"))}${dots([[34, 138], [126, 138], [42, 130], [118, 130]], t("#C9CED8"), 2.2)}`,
    extra: `<g stroke="${t("#7B5BE8")}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M132 55L132 33Q142 37 140 46"/></g><ellipse cx="128" cy="57" rx="5.4" ry="3.8" transform="rotate(-20 128 57)" fill="${t("#7B5BE8")}"/>` + star(22, 50, 5, t("#F2C230")),
  }),
  daisy: ({ t }) => ({
    back: dots([[48, 60, 14], [62, 44, 15], [80, 38, 16], [98, 44, 15], [112, 60, 14], [42, 80, 10], [118, 80, 10]], t("#3A2018")),
    face: `<ellipse cx="66" cy="75" rx="9" ry="3.6" fill="${t("#8CC8F0")}"/><ellipse cx="94" cy="75" rx="9" ry="3.6" fill="${t("#8CC8F0")}"/>`,
    over: flower(56, 52, t("#F58AB4"), t("#F2C230"), 5.4) + flower(72, 42, "#FFFFFF", t("#F2B83A"), 5.4) + flower(90, 42, t("#F2B83A"), t("#E8553A"), 5.4) + flower(106, 52, t("#F58AB4"), t("#F2C230"), 5.4) +
      `<circle cx="43" cy="100" r="8.5" fill="none" stroke="${t("#F2B83A")}" stroke-width="4"/><circle cx="117" cy="100" r="8.5" fill="none" stroke="${t("#F2B83A")}" stroke-width="4"/>`,
    body: `<path d="M60 118Q80 130 100 118" stroke="${t("#E8A220")}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    extra: [[126, 40, 20], [138, 62, -30], [20, 58, 40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.2" transform="rotate(${r} ${x} ${y})" fill="${t("#F58AB4")}"/>`).join(""),
  }),
  doc: ({ t }) => ({
    back: dots([[46, 58, 16], [62, 38, 18], [80, 32, 19], [98, 38, 18], [114, 58, 16], [38, 82, 12], [122, 82, 12], [36, 102, 8], [124, 102, 8]], "#F4F1EA"),
    face: dots([[54, 62, 8], [70, 52, 9], [90, 52, 9], [106, 62, 8]], "#F4F1EA"),
    over: `<circle cx="64" cy="82" r="14.5" fill="#FFFFFF" fill-opacity=".5" stroke="${t("#2D4E7A")}" stroke-width="4.4"/><circle cx="96" cy="82" r="14.5" fill="#FFFFFF" fill-opacity=".5" stroke="${t("#2D4E7A")}" stroke-width="4.4"/><path d="M78 80Q80 77 82 80M49 78L42 74M111 78L118 74" stroke="${t("#2D4E7A")}" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M54 76Q58 72 63 72" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
    body: `<path d="M70 118L80 140L90 118Z" fill="${t("#7CB6E8")}"/><path d="M80 140V152M62 120L78 144M98 120L82 144" stroke="${t("#C9C2B2")}" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="100" y="134" width="15" height="13" rx="3" fill="none" stroke="${t("#C9C2B2")}" stroke-width="2.2"/><path d="M106 134V127M110 134V128" stroke="${t("#E8553A")}" stroke-width="3" stroke-linecap="round"/>`,
    extra: `<g fill="#FFFFFF" fill-opacity=".5" stroke="${t("#7DC8F0")}" stroke-width="2.4"><circle cx="128" cy="56" r="7"/><circle cx="140" cy="38" r="5"/><circle cx="130" cy="24" r="3.4"/></g>`,
  }),
  sparky: ({ t, clip }) => ({
    over: `<path d="M36 62Q80 70 124 62L128 70Q80 80 32 70Z" fill="${t("#B2301F")}"/><path d="M42 62C38 20 122 20 118 62Z" fill="${t("#D9402E")}"/><path d="M68 30H92L90 48L80 55L70 48Z" fill="${t("#F2C230")}"/>${star(80, 41, 5, "#FFFFFF")}`,
    face: `<ellipse cx="101" cy="98" rx="8" ry="4.2" fill="#2A2020" fill-opacity=".5"/>`,
    body: `<g ${clip} stroke="#F6F4F0" stroke-width="6"><path d="M20 134H140M20 146H140"/></g>`,
    extra: `<path d="M132 52C122 44 134 40 130 28C142 36 148 46 142 56C138 62 128 60 132 52Z" fill="${t("#F07A2A")}"/><path d="M134 54C130 50 136 48 135 42C140 46 142 52 138 56Z" fill="${t("#F2C230")}"/>`,
  }),
  joy: ({ t }) => ({
    back: `<path d="M44 78C40 48 52 40 62 40L56 80Z" fill="${t("#3A2420")}"/><path d="M116 78C120 48 108 40 98 40L104 80Z" fill="${t("#3A2420")}"/>`,
    over: `<path d="M48 58L52 32Q80 24 108 32L112 58Z" fill="#FFFFFF"/><rect x="76" y="34" width="8" height="18" rx="2" fill="${t("#D9402E")}"/><rect x="71" y="39" width="18" height="8" rx="2" fill="${t("#D9402E")}"/>`,
    body: `<path d="M66 118L80 136L94 118Z" fill="#FFFFFF"/><path d="M62 120Q56 144 78 146" stroke="${t("#3A3A48")}" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle cx="80" cy="146" r="5.4" fill="${t("#C9CED8")}" stroke="${t("#3A3A48")}" stroke-width="2"/>`,
    extra: `<path d="M126 48C122 40 132 36 134 44C136 36 146 40 142 48C140 54 134 58 134 58C134 58 128 54 126 48Z" fill="${t("#F58AB4")}"/>` + star(24, 50, 5, t("#7CB6E8")),
  }),
  bolt: ({ t, clip }) => ({
    face: dots([[58, 106], [66, 110], [74, 112], [86, 112], [94, 110], [102, 106], [52, 98], [108, 98]], t("#6A3E22"), 1.4),
    over: `<path d="M36 62Q80 72 124 62L124 69Q80 79 36 69Z" fill="${t("#E0AE1E")}"/><path d="M42 62C40 22 120 22 118 62Z" fill="${t("#F2C230")}"/><rect x="73" y="20" width="14" height="36" rx="5" fill="${t("#E0AE1E")}"/>`,
    body: `<path d="M34 134Q50 120 66 118L72 152L28 152Z" fill="${t("#F2842E")}"/><path d="M126 134Q110 120 94 118L88 152L132 152Z" fill="${t("#F2842E")}"/><g ${clip} stroke="#F6F4F0" stroke-width="5"><path d="M28 140H72M88 140H132"/></g>`,
    extra: star(130, 44, 6, t("#F2C230")) + star(142, 64, 4, t("#F07A2A")) + star(22, 52, 4, "#FFFFFF"),
  }),
  skye: ({ t }) => ({
    over: `<path d="M42 54C40 24 120 24 118 54Z" fill="#F4F4F6"/><path d="M40 46H120V58H40Z" fill="${t("#26304A")}"/><circle cx="80" cy="52" r="7" fill="${t("#F2B83A")}"/>${star(80, 52, 4, t("#D9402E"))}<path d="M44 60Q80 74 116 60L116 65Q80 79 44 65Z" fill="#1A2238"/>` +
      `<path d="M50 78C50 70 72 70 75 78C75 88 52 90 50 78Z" fill="${t("#3A3A48")}" fill-opacity=".85" stroke="${t("#F2B83A")}" stroke-width="3"/><path d="M110 78C110 70 88 70 85 78C85 88 108 90 110 78Z" fill="${t("#3A3A48")}" fill-opacity=".85" stroke="${t("#F2B83A")}" stroke-width="3"/><path d="M75 77Q80 74 85 77" stroke="${t("#F2B83A")}" stroke-width="3" fill="none"/>`,
    body: `<path d="M66 118L80 138L94 118Z" fill="#FFFFFF"/><path d="M78 128H82L84 146L80 150L76 146Z" fill="${t("#26304A")}"/><rect x="30" y="128" width="24" height="7" rx="3" fill="${t("#F2B83A")}"/><rect x="106" y="128" width="24" height="7" rx="3" fill="${t("#F2B83A")}"/>`,
    extra: star(130, 44, 6, "#FFFFFF") + star(142, 62, 4, t("#7CB6E8")) + star(22, 50, 4, t("#F2B83A")),
  }),
  mimi: ({ t, clip }) => ({
    back: `<circle cx="80" cy="30" r="12" fill="${t("#3A2420")}"/>`,
    face: `<path d="M96 88L109 93" stroke="${t("#2F5DA8")}" stroke-width="5.6" stroke-linecap="round"/>`,
    over: `<path d="M44 60C40 30 74 20 98 26C118 32 122 52 114 60C100 54 62 56 44 60Z" fill="${t("#D9402E")}"/><circle cx="92" cy="24" r="4" fill="${t("#9E2A1C")}"/><path d="M56 48C66 40 82 38 94 40" stroke="${t("#F08070")}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    body: `<g ${clip}>${dots([[44, 134, 7], [108, 140, 6], [78, 146, 5]], t("#D9402E"))}${dots([[64, 128, 5], [122, 130, 7]], t("#2F5DA8"))}${dots([[92, 132, 5], [40, 148, 5]], t("#F2C230"))}</g>`,
    extra: `<circle cx="128" cy="44" r="6" fill="${t("#D9402E")}"/><circle cx="141" cy="58" r="4.4" fill="${t("#F2B83A")}"/><circle cx="121" cy="62" r="4" fill="${t("#2F5DA8")}"/>`,
  }),
  lumi: ({ t, clip }) => ({
    face: `<path d="M44 90C46 128 114 128 116 90C108 106 52 106 44 90Z" fill="${t("#7A4A2A")}"/>`,
    over: `<path d="M46 62C42 30 118 30 114 62Z" fill="${t("#4F7A4C")}"/><rect x="44" y="54" width="72" height="13" rx="6.5" fill="${t("#3C6139")}"/>` +
      `<path d="M58 98C58 88 72 86 80 94C88 86 102 88 102 98C96 102 88 100 80 97C72 100 64 102 58 98Z" fill="${t("#5A3520")}"/>`,
    body: `<g ${clip} stroke="${INK}" stroke-width="4" stroke-opacity=".75"><path d="M20 130H140M20 146H140M46 118V152M70 118V152M94 118V152M118 118V152"/></g>`,
    extra: `<path d="M128 34C140 28 150 36 148 48C138 52 126 46 128 34Z" fill="${t("#E8803A")}"/><path d="M24 44C34 38 44 44 42 54C32 58 22 52 24 44Z" fill="${t("#D9402E")}"/>`,
  }),
  kage: ({ t }) => ({
    back: `<path d="M34 80C32 28 128 28 126 80C126 118 104 128 80 128C56 128 34 118 34 80Z" fill="#2E2A3A"/>`,
    face: `<path d="M42 76C40 48 58 36 80 36C102 36 120 48 118 76C118 100 102 116 80 116C58 116 42 100 42 76Z" fill="#2E2A3A"/><rect x="47" y="67" width="66" height="24" rx="12" fill="${t("#E5A27A")}"/>`,
    over: `<rect x="38" y="50" width="84" height="11" rx="5" fill="${t("#D9402E")}"/><path d="M118 56L144 46M118 58L146 68" stroke="${t("#D9402E")}" stroke-width="6" stroke-linecap="round"/><path d="M80 50V61" stroke="#F4F4F6" stroke-width="3"/>`,
    body: `<path d="M44 120L116 150M116 120L44 150" stroke="#F4F4F6" stroke-width="5" stroke-opacity=".9"/><path d="M28 146H132" stroke="${t("#D9402E")}" stroke-width="6"/>`,
    hide: ["nose", "mouth", "cheeks"],
    extra: `<path d="M128 40L132 48L141 50L134 55L136 64L128 59L120 64L122 55L115 50L124 48Z" fill="${t("#C9CED8")}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` + star(22, 54, 4, "#FFFFFF"),
  }),
  merlin: ({ t }) => ({
    face: `<path d="M44 90C42 128 66 150 80 152C94 150 118 128 116 90C108 106 52 106 44 90Z" fill="#F4F4F6"/><path d="M60 98C64 90 74 90 80 96C86 90 96 90 100 98C94 102 88 100 80 98C72 100 66 102 60 98Z" fill="#F4F4F6"/>`,
    over: `<path d="M40 60C54 40 74 22 98 4C102 24 112 44 120 60Z" fill="${t("#5A3AA8")}"/><ellipse cx="80" cy="60" rx="48" ry="9" fill="${t("#472C8A")}"/><path d="M54 57Q80 64 106 57" stroke="${t("#F2B83A")}" stroke-width="5" stroke-linecap="round" fill="none"/>${star(92, 34, 5, t("#F2C230"))}${star(78, 48, 3.4, "#FFFFFF")}`,
    body: `<path d="M24 152C28 130 50 120 80 120C110 120 132 130 136 152" fill="none" stroke="${t("#F2B83A")}" stroke-width="3.4"/>${star(50, 142, 4, t("#F2C230"))}${star(112, 138, 4, t("#F2C230"))}${star(88, 146, 3, "#FFFFFF")}`,
    extra: star(130, 40, 6, t("#F2C230")) + star(142, 60, 4, t("#B58CFF")) + star(22, 44, 5, t("#7CB6E8")),
  }),
  pop: ({ t }) => ({
    back: [[46, 56, 15, "#F0408A"], [62, 40, 16, "#F2C230"], [80, 34, 17, "#5AA8F0"], [98, 40, 16, "#58A64A"], [114, 56, 15, "#F0408A"], [40, 78, 11, "#F2C230"], [120, 78, 11, "#5AA8F0"]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t(c as string)}"/>`).join(""),
    face: `${star(64, 80, 11, t("#5AA8F0"))}<path d="M94 70L102 80L94 90L86 80Z" fill="${t("#D9402E")}"/>`,
    nose: `<circle cx="80" cy="91" r="11" fill="${t("#E0302A")}"/><circle cx="76" cy="87" r="3" fill="#FFFFFF" fill-opacity=".55"/>`,
    body: `<path d="M64 126L80 134L64 142Z" fill="${t("#D9402E")}"/><path d="M96 126L80 134L96 142Z" fill="${t("#D9402E")}"/><circle cx="80" cy="134" r="4" fill="${t("#9E2A1C")}"/>${dots([[40, 134], [122, 140], [52, 148], [108, 148]], "#FFFFFF", 3.6)}`,
    extra: [[128, 40, 5, "#F0408A"], [140, 56, 4, "#F2C230"], [122, 58, 3.6, "#5AA8F0"]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t(c as string)}"/>`).join(""),
  }),
  spin: ({ t }) => ({
    face: `<path d="M48 68C48 48 62 40 80 40C98 40 112 48 112 68C102 58 58 58 48 68Z" fill="${t("#1F1614")}"/>`,
    over: `<path d="M46 58C44 26 116 26 114 58Z" fill="${t("#3A7BD8")}"/><path d="M42 58Q80 52 118 58L118 63Q80 57 42 63Z" fill="${t("#2A5DA8")}"/>` +
      `<path d="M44 84C42 20 118 20 116 84" stroke="#26262E" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="33" y="72" width="17" height="28" rx="8.5" fill="${t("#F2B83A")}"/><rect x="110" y="72" width="17" height="28" rx="8.5" fill="${t("#F2B83A")}"/><rect x="38" y="78" width="7" height="16" rx="3.5" fill="${t("#C98A10")}"/><rect x="115" y="78" width="7" height="16" rx="3.5" fill="${t("#C98A10")}"/>`,
    body: `<path d="M54 120Q80 146 106 120" stroke="${t("#F2B83A")}" stroke-width="4" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/><circle cx="80" cy="140" r="8" fill="${t("#F2B83A")}"/><circle cx="77" cy="137" r="2.4" fill="#FFFFFF" fill-opacity=".7"/>`,
    extra: `<g stroke="${t("#7B5BE8")}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M134 52L134 30Q144 34 142 43"/></g><ellipse cx="130" cy="54" rx="5.4" ry="3.8" transform="rotate(-20 130 54)" fill="${t("#7B5BE8")}"/>` + star(22, 46, 5, t("#F0408A")),
  }),
  regina: ({ t }) => ({
    back: dots([[46, 60, 15], [62, 42, 16], [80, 36, 17], [98, 42, 16], [114, 60, 15], [40, 82, 11], [120, 82, 11]], t("#2A1A16")),
    face: dots([[56, 56, 8], [72, 48, 9], [90, 48, 9], [106, 58, 8]], t("#2A1A16")),
    over: `<path d="M50 52L54 22L68 38L80 14L92 38L106 22L110 52Z" fill="${t("#F2B83A")}"/><path d="M50 44H110V54H50Z" fill="${t("#E8A220")}"/>${dots([[54, 22], [106, 22]], t("#D9402E"), 4)}${dots([[80, 14]], t("#5AA8F0"), 4.4)}${dots([[66, 49], [80, 49], [94, 49]], "#FFFFFF", 2.6)}` +
      `<circle cx="42" cy="102" r="5.4" fill="#FFFFFF" stroke="${t("#F2B83A")}" stroke-width="2.4"/><circle cx="118" cy="102" r="5.4" fill="#FFFFFF" stroke="${t("#F2B83A")}" stroke-width="2.4"/>`,
    body: dots([[54, 126, 8], [68, 132, 8], [82, 134, 8], [96, 132, 8], [108, 126, 8]], "#F4F1EA"),
    extra: star(130, 44, 6, t("#F2C230")) + star(142, 62, 4, "#FFFFFF") + star(22, 50, 5, t("#F2C230")),
  }),
  dent: ({ t }) => ({
    over: `<path d="M84 30C74 2 104 -4 116 16C104 14 98 22 96 30Z" fill="${t("#D9402E")}"/><path d="M40 66C38 24 122 24 120 66Z" fill="${t("#AEB6C4")}"/><path d="M40 56H120V70H40Z" fill="${t("#8892A4")}"/><path d="M40 66L40 100Q46 108 52 100L52 66Z" fill="${t("#AEB6C4")}"/><path d="M120 66L120 100Q114 108 108 100L108 66Z" fill="${t("#AEB6C4")}"/>${dots([[52, 63], [68, 63], [92, 63], [108, 63]], "#E4E8EF", 2.4)}<path d="M54 36Q68 30 82 32" stroke="#E4E8EF" stroke-width="3.4" stroke-linecap="round" fill="none"/>`,
    body: `<path d="M64 118L96 118L100 152L60 152Z" fill="${t("#D9402E")}"/><rect x="77" y="124" width="6" height="24" fill="#FFFFFF"/><rect x="70" y="131" width="20" height="6" fill="#FFFFFF"/>${dots([[38, 132, 14], [122, 132, 14]], t("#8892A4"))}`,
    extra: star(132, 48, 6, t("#F2C230")) + star(142, 68, 3.6, "#FFFFFF") + star(22, 54, 4, t("#7CB6E8")),
  }),
  ace: ({ t }) => ({
    back: `<path d="M44 74C40 40 120 40 116 74C108 56 52 56 44 74Z" fill="${t("#5A3520")}"/>`,
    over: `<path d="M42 50Q80 40 118 50L118 60Q80 50 42 60Z" fill="#FFFFFF"/><path d="M36 58Q80 80 124 58Q124 68 80 80Q36 68 36 58Z" fill="${t("#58A64A")}"/>`,
    body: `<path d="M62 118L80 132L98 118L104 128L80 146L56 128Z" fill="#FFFFFF"/>`,
    extra: `<circle cx="132" cy="46" r="9" fill="${t("#D6E84A")}"/><path d="M125 40Q132 46 125 54M139 40Q132 46 139 54" stroke="#FFFFFF" stroke-width="2" fill="none"/>` + star(22, 52, 4, "#FFFFFF"),
  }),
  dash: ({ t }) => ({
    back: `<path d="M46 72L42 42L58 54L64 32L78 48L90 30L98 50L114 38L112 74Z" fill="${t("#2A1A14")}"/>`,
    over: `<path d="M40 60Q80 50 120 60L120 69Q80 59 40 69Z" fill="${t("#D9402E")}"/><path d="M120 62L138 56M120 66L140 74" stroke="${t("#D9402E")}" stroke-width="5" stroke-linecap="round"/>`,
    body: `<rect x="58" y="126" width="44" height="26" rx="3" fill="#FFFFFF"/><path d="M68 134H92L80 148" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    extra: `<g fill="${t("#8FD0F2")}">${[[124, 40], [138, 58], [22, 48]].map(([x, y]) => `<path d="M${x} ${y - 6}C${x - 5} ${y + 1} ${x - 4} ${y + 6} ${x} ${y + 6}C${x + 4} ${y + 6} ${x + 5} ${y + 1} ${x} ${y - 6}Z"/>`).join("")}</g>`,
  }),
  hoops: ({ t }) => ({
    face: `<path d="M48 66C48 48 62 40 80 40C98 40 112 48 112 66C102 54 58 54 48 66Z" fill="${t("#1F1614")}"/>`,
    over: `<path d="M42 60Q80 52 118 60L118 68Q80 60 42 68Z" fill="${t("#F07A2A")}"/>`,
    body: `<path d="M56 118Q80 140 104 118L110 128Q80 154 50 128Z" fill="#FFFFFF"/>`,
    extra: `<circle cx="132" cy="46" r="10" fill="${t("#F07A2A")}"/><path d="M122 46H142M132 36V56M125 39Q132 46 125 53M139 39Q132 46 139 53" stroke="#26262E" stroke-width="1.8" fill="none"/>` + star(22, 50, 4, t("#F2C230")),
  }),
  kicker: ({ t, clip }) => ({
    face: `<path d="M50 68C50 46 66 40 80 40C94 40 110 46 108 68C100 56 60 56 52 68Z" fill="${t("#1A1412")}"/>`,
    over: `<rect x="85" y="85" width="18" height="8" rx="3.4" fill="${t("#F2D2A8")}" transform="rotate(-25 94 89)"/><path d="M93 82L96 96" stroke="${t("#E8C090")}" stroke-width="1.6"/>`,
    body: `<g ${clip} stroke="#FFFFFF" stroke-width="7"><path d="M44 118V152M66 118V152M94 118V152M116 118V152"/></g>`,
    extra: `<circle cx="132" cy="46" r="10" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/><path d="M132 40L137 44L135 50H129L127 44Z" fill="${INK}"/>` + star(22, 52, 4, t("#F2C230")),
  }),
  champ: ({ t }) => ({
    over: [[46, 72, -60], [45, 60, -35], [50, 49, -10], [60, 41, 20], [72, 36, 40], [114, 72, 60], [115, 60, 35], [110, 49, 10], [100, 41, -20], [88, 36, -40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="3.6" transform="rotate(${r} ${x} ${y})" fill="${t("#58A64A")}"/>`).join(""),
    body: `<path d="M62 118L80 142L98 118" stroke="${t("#D9402E")}" stroke-width="8" fill="none"/><circle cx="80" cy="144" r="9" fill="${t("#F2B83A")}"/>${star(80, 144, 5, "#FFF3C0")}`,
    extra: star(130, 44, 6, t("#F2C230")) + star(142, 62, 4, "#FFFFFF") + star(22, 50, 5, t("#F2C230")),
  }),
  gambit: ({ t, clip }) => ({
    face: `<path d="M50 70C48 44 66 38 80 40C94 38 112 44 110 70C102 56 90 52 80 54C70 52 58 56 50 70Z" fill="${t("#6A3E22")}"/>`,
    over: `<circle cx="65" cy="82" r="11.5" fill="#FFFFFF" fill-opacity=".3" stroke="${INK}" stroke-width="4.4"/><circle cx="95" cy="82" r="11.5" fill="#FFFFFF" fill-opacity=".3" stroke="${INK}" stroke-width="4.4"/><path d="M76 80Q80 77 84 80" stroke="${INK}" stroke-width="3.6" fill="none"/>`,
    body: `<g ${clip} fill="none" stroke="${t("#8A6A3A")}" stroke-width="3"><path d="M20 118L80 178M50 118L110 178M80 118L140 178M110 118L170 178M140 118L200 178M140 118L80 178M110 118L50 178M80 118L20 178M170 118L110 178M50 118L-10 178"/></g><path d="M64 124L80 132L64 140Z" fill="${t("#D9402E")}"/><path d="M96 124L80 132L96 140Z" fill="${t("#D9402E")}"/><circle cx="80" cy="132" r="3.6" fill="${t("#9E2A1C")}"/>`,
    extra: `<circle cx="132" cy="36" r="6" fill="${t("#3A3A48")}"/><path d="M126 58Q128 46 132 44Q136 46 138 58Z" fill="${t("#3A3A48")}"/><rect x="123" y="58" width="18" height="4.4" rx="2" fill="${t("#3A3A48")}"/>`,
  }),
  pixel: ({ t }) => ({
    back: dots([[48, 56, 14], [64, 40, 15], [82, 36, 15], [100, 42, 15], [114, 58, 14], [42, 78, 9]], t("#7B5BE8")),
    face: dots([[60, 54, 7], [76, 48, 8], [94, 50, 8], [104, 58, 6]], t("#7B5BE8")),
    over: `<path d="M44 84C42 24 118 24 116 84" stroke="#26262E" stroke-width="5.6" stroke-linecap="round" fill="none"/><rect x="33" y="72" width="17" height="28" rx="8.5" fill="${t("#35D0D8")}"/><rect x="110" y="72" width="17" height="28" rx="8.5" fill="${t("#35D0D8")}"/><path d="M40 98Q44 116 66 114" stroke="#26262E" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="68" cy="114" r="4.4" fill="#26262E"/>`,
    body: `<path d="M68 120V140M92 120V140" stroke="#F4F4F6" stroke-width="3.4" stroke-linecap="round"/>`,
    extra: `<rect x="124" y="36" width="8" height="8" fill="${t("#F0408A")}"/><rect x="136" y="48" width="6" height="6" fill="${t("#35D0D8")}"/><rect x="120" y="52" width="5" height="5" fill="${t("#F2C230")}"/>`,
  }),
  yogi: ({ t }) => ({
    back: `<circle cx="80" cy="30" r="12" fill="${t("#3A2420")}"/>`,
    face: `<path d="M50 70C48 46 66 40 80 40C94 40 112 46 110 70C102 56 58 56 50 70Z" fill="${t("#3A2420")}"/>`,
    over: `<path d="M44 62Q80 54 116 62L116 69Q80 61 44 69Z" fill="${t("#F2B83A")}"/><circle cx="80" cy="64" r="4.4" fill="${t("#D9402E")}"/>`,
    body: `<path d="M44 124Q80 150 116 124" stroke="${t("#F2B83A")}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    extra: [-50, -25, 0, 25, 50].map((a) => `<ellipse cx="130" cy="46" rx="4" ry="10" transform="rotate(${a} 130 56)" fill="${t("#F58AB4")}"/>`).join("") + star(22, 50, 5, t("#F2C230")),
  }),
  paco: ({ t }) => ({
    over: `<ellipse cx="80" cy="52" rx="66" ry="12" fill="${t("#E8C36A")}"/><path d="M56 50C54 14 106 14 104 50Z" fill="${t("#F0CF7C")}"/><path d="M56 42Q80 50 104 42" stroke="${t("#D9402E")}" stroke-width="5" fill="none"/><path d="M20 54Q80 70 140 54" stroke="${t("#D9402E")}" stroke-width="3" fill="none"/>` +
      `<path d="M56 98C56 88 72 86 80 94C88 86 104 88 104 98C98 102 88 100 80 97C72 100 62 102 56 98Z" fill="#1F1614"/>`,
    body: `<path d="M64 124L80 132L64 140Z" fill="${t("#D9402E")}"/><path d="M96 124L80 132L96 140Z" fill="${t("#D9402E")}"/>${dots([[80, 146], [80, 134]], t("#F2B83A"), 3)}`,
    extra: `<g stroke="${t("#7B5BE8")}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M134 56L134 34Q144 38 142 47"/></g><ellipse cx="130" cy="58" rx="5.4" ry="3.8" transform="rotate(-20 130 58)" fill="${t("#7B5BE8")}"/>` + star(22, 50, 5, t("#F2C230")),
  }),
  taiko: ({ t }) => ({
    back: `<circle cx="80" cy="28" r="9" fill="#1F1614"/>`,
    face: `<path d="M48 70C48 46 64 40 80 40C96 40 112 46 112 70C102 56 58 56 48 70Z" fill="#1F1614"/>`,
    over: `<path d="M42 56Q80 48 118 56L118 65Q80 57 42 65Z" fill="#FFFFFF"/><circle cx="80" cy="57" r="6.4" fill="${t("#D9402E")}"/><path d="M118 58L134 62M118 62L136 72" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`,
    body: `<path d="M66 118L80 150M94 118L80 150" stroke="#F4F4F6" stroke-width="5"/>`,
    extra: [[126, 40, 20], [138, 60, -30], [20, 56, 40]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="3" transform="rotate(${r} ${x} ${y})" fill="${t("#F7A8C4")}"/>`).join("") + star(130, 76, 4, t("#F2C230")),
  }),
  raj: ({ t }) => ({
    over: `<path d="M42 62C38 22 122 22 118 62C100 52 60 52 42 62Z" fill="${t("#D9306A")}"/><path d="M46 50Q80 38 114 50M48 40Q80 28 112 40" stroke="${t("#F07AA0")}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M42 58Q80 48 118 58L118 63Q80 53 42 63Z" fill="${t("#F2B83A")}"/><circle cx="80" cy="46" r="6" fill="${t("#F2B83A")}"/><circle cx="80" cy="46" r="3" fill="${t("#2F8AD8")}"/><path d="M82 40C80 20 96 12 108 18C100 22 94 30 90 42Z" fill="${t("#2FB8A8")}"/>` +
      `<path d="M56 98C54 88 70 88 80 94C90 88 106 88 104 98C100 93 92 94 84 98C76 94 68 93 56 98Z" fill="#1F1614"/><path d="M56 98C52 96 50 90 54 86M104 98C108 96 110 90 106 86" stroke="#1F1614" stroke-width="3.4" stroke-linecap="round" fill="none"/>`,
    body: dots([[56, 134], [80, 140], [104, 134], [68, 148], [92, 148]], t("#E8A220"), 3.4),
    extra: star(130, 44, 6, t("#F2C230")) + star(142, 62, 4, t("#F58AB4")) + star(22, 50, 5, t("#F2C230")),
  }),
  aloha: ({ t }) => ({
    back: `<path d="M44 78C40 40 120 40 116 78L122 130L100 124L104 80L56 80L60 124L38 130Z" fill="#1F1614"/>`,
    face: `<path d="M50 70C50 50 66 44 80 46C94 44 110 50 110 70C100 58 60 58 50 70Z" fill="#1F1614"/>`,
    over: flower(112, 58, t("#E8403A"), t("#F2C230"), 7.4) + `<ellipse cx="102" cy="68" rx="8" ry="3.4" transform="rotate(30 102 68)" fill="${t("#58A64A")}"/>`,
    body: flower(56, 128, t("#F58AB4"), "#FFFFFF", 3.6) + flower(66, 136, t("#F2C230"), t("#E8553A"), 3.6) + flower(80, 140, t("#F07A2A"), "#FFFFFF", 3.6) + flower(94, 136, t("#F58AB4"), "#FFFFFF", 3.6) + flower(104, 128, t("#F2C230"), t("#E8553A"), 3.6),
    extra: star(130, 46, 6, t("#F2C230")) + star(142, 64, 4, t("#F07A2A")) + star(22, 50, 4, "#FFFFFF"),
  }),
  mime: ({ t, clip }) => ({
    over: `<path d="M44 60C40 30 74 20 98 26C118 32 122 52 114 60C100 54 62 56 44 60Z" fill="#26262E"/><circle cx="92" cy="24" r="4" fill="#26262E"/><path d="M56 48C66 40 82 38 94 40" stroke="#6A6A7A" stroke-width="3" stroke-linecap="round" fill="none"/>` +
      `<path d="M60 90Q58 100 62 104" stroke="${t("#8FD0F2")}" stroke-width="0"/><path d="M104 92C100 98 101 102 104 102C107 102 108 98 104 92Z" fill="${t("#8FD0F2")}"/>`,
    body: `<g ${clip} stroke="${INK}" stroke-width="6"><path d="M20 128H140M20 142H140"/></g>`,
    extra: star(130, 44, 5, "#FFFFFF") + star(142, 62, 4, t("#D9402E")),
  }),
  ramses: ({ t }) => ({
    back: `<path d="M38 72C36 28 124 28 122 72L130 116L106 104L106 72L54 72L54 104L30 116Z" fill="${t("#F2B83A")}"/><g stroke="${t("#2F5DA8")}" stroke-width="3.4"><path d="M38 84L34 108M46 84L44 104M122 84L126 108M114 84L116 104"/></g>`,
    over: `<path d="M44 58C60 48 100 48 116 58L116 66C100 56 60 56 44 66Z" fill="${t("#F2B83A")}"/><path d="M56 53V62M68 50V60M80 49V59M92 50V60M104 53V62" stroke="${t("#2F5DA8")}" stroke-width="3.2"/><path d="M80 47Q73 36 80 28Q87 36 80 47Z" fill="${t("#F2B83A")}"/><path d="M53 82L44 79M107 82L116 79" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
    body: `<path d="M42 124Q80 156 118 124" stroke="${t("#F2B83A")}" stroke-width="7" fill="none"/><path d="M50 124Q80 148 110 124" stroke="${t("#2F5DA8")}" stroke-width="5" fill="none"/><path d="M57 124Q80 141 103 124" stroke="${t("#D9402E")}" stroke-width="4" fill="none"/>`,
    extra: star(130, 46, 6, t("#F2C230")) + star(142, 66, 4, t("#2FB8A8")) + star(22, 50, 5, t("#F2C230")),
  }),
  hood: ({ t }) => ({
    face: dots([[60, 108], [68, 111], [80, 113], [92, 111], [100, 108], [54, 100], [106, 100]], t("#7A4A30"), 1.4),
    over: `<path d="M44 64C46 36 84 16 118 26C110 38 114 52 118 62C96 56 64 58 44 64Z" fill="${t("#4F7A4C")}"/><path d="M104 30C112 8 130 6 138 10C128 14 122 24 114 36Z" fill="${t("#D9402E")}"/>`,
    body: `<path d="M60 118Q80 132 100 118" stroke="${t("#7A4A2A")}" stroke-width="5" fill="none"/><path d="M72 128L88 138M88 128L72 138" stroke="${t("#7A4A2A")}" stroke-width="2.6" stroke-linecap="round"/>`,
    extra: `<path d="M120 36L148 62" stroke="${t("#7A4A2A")}" stroke-width="3" stroke-linecap="round"/><path d="M148 62L146 52L138 60Z" fill="${t("#AEB6C4")}"/>` + star(22, 50, 4, t("#F2C230")),
  }),
  noel: ({ t }) => ({
    face: `<path d="M44 90C42 128 66 150 80 152C94 150 118 128 116 90C108 106 52 106 44 90Z" fill="#F4F4F6"/><path d="M60 98C64 90 74 90 80 96C86 90 96 90 100 98C94 102 88 100 80 98C72 100 66 102 60 98Z" fill="#F4F4F6"/>`,
    over: `<path d="M42 62C40 22 120 22 118 62Z" fill="${t("#D9402E")}"/><path d="M100 28C128 28 144 46 138 72C132 62 122 54 112 48Z" fill="${t("#D9402E")}"/><circle cx="138" cy="72" r="9" fill="#FFFFFF"/><rect x="40" y="54" width="80" height="14" rx="7" fill="#FFFFFF"/>`,
    body: `<rect x="24" y="140" width="112" height="10" fill="#26262E"/><rect x="72" y="137" width="16" height="15" rx="2" fill="${t("#F2B83A")}"/>`,
    extra: dots([[126, 38, 4], [140, 56, 3], [22, 50, 3.6], [132, 26, 3]], "#FFFFFF"),
  }),
};

const BROW: Record<Brow, [string, string]> = {
  happy: ["M57 71Q66 65 75 70", "M85 70Q94 65 103 71"],
  angry: ["M55 66L76 74", "M105 66L84 74"],
  worry: ["M57 73L75 67", "M103 73L85 67"],
  flat: ["M58 70L76 70", "M84 70L102 70"],
  up: ["M58 68Q66 61 75 66", "M85 66Q94 61 102 68"],
};

export function buildDoodlesSvg(options: DoodlesOptions = {}) {
  const doodle = resolveDoodle(options);
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const palette = DOODLE_PALETTES.includes(options.palette!) ? options.palette! : "natural";
  const tile = DOODLE_TILES.includes(options.tile!) ? options.tile! : "none";
  const t = (hex: string) => doodleTint(hex, palette);
  const uid = `${P}-dl-${doodle.id}-${palette}`;
  const skin = t(doodle.skin);
  const topC = t(doodle.top);
  const skinDark = shade(skin, -0.2);
  const noseC = mix(skin, t("#D83A28"), 0.5);
  const cheekC = mix(skin, t("#E0402E"), 0.62);
  const gear = GEAR[doodle.id]!({ t, clip: `clip-path="url(#${uid}t)"`, skin });

  const mouth = {
    grin: `<path d="M66 101Q80 121 94 101Q80 107 66 101Z" fill="#FFF8EE" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    smile: `<path d="M67 102Q80 114 93 102" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="80" cy="106" rx="4.6" ry="5.6" fill="${INK}"/>`,
    frown: `<path d="M69 110Q80 99 91 110" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`,
    smirk: `<path d="M68 106Q82 112 93 100" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`,
    tongue: `<path d="M66 101Q80 121 94 101Q80 107 66 101Z" fill="${INK}"/><path d="M74 108Q80 118 87 108Z" fill="${t("#F58AB4")}"/>`,
  }[doodle.mouth];
  const eyes =
    doodle.eyes === "closed"
      ? `<path d="M59 82Q66 89 73 82M87 82Q94 89 101 82" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`
      : doodle.eyes === "white"
      ? `<ellipse cx="66" cy="81" rx="6.4" ry="6" fill="#FFFFFF"/><ellipse cx="94" cy="81" rx="6.4" ry="6" fill="#FFFFFF"/><circle cx="67" cy="82" r="3.4" fill="${INK}"/><circle cx="93" cy="82" r="3.4" fill="${INK}"/>`
      : `<circle cx="66" cy="81" r="3.8" fill="${INK}"/><circle cx="94" cy="81" r="3.8" fill="${INK}"/><circle cx="67.2" cy="79.6" r="1.1" fill="#FFFFFF"/><circle cx="95.2" cy="79.6" r="1.1" fill="#FFFFFF"/>`;
  const [bl, br] = BROW[doodle.brow];
  const hide = gear.hide ?? [];

  const headPath = "M42 76C40 48 58 36 80 36C102 36 120 48 118 76C118 100 102 116 80 116C58 116 42 100 42 76Z";
  const art =
    `<g data-part="body"><rect x="70" y="104" width="20" height="22" fill="${skinDark}"/>` +
    `<path d="M26 152C28 128 48 118 80 118C112 118 132 128 134 152Z" fill="${topC}"/>${gear.body ?? ""}</g>` +
    `<g data-part="head">${gear.back ?? ""}<ellipse cx="42" cy="90" rx="6.5" ry="9" fill="${skin}"/><ellipse cx="118" cy="90" rx="6.5" ry="9" fill="${skin}"/>` +
    `<path d="${headPath}" fill="${skin}"/>` +
    `${hide.includes("cheeks") ? "" : `<circle cx="58" cy="93" r="9.5" fill="${cheekC}"/><circle cx="102" cy="93" r="9.5" fill="${cheekC}"/>`}${gear.face ?? ""}` +
    `${hide.includes("nose") ? "" : gear.nose ?? `<ellipse cx="80" cy="91" rx="8.6" ry="7.6" fill="${noseC}"/><path d="M75 88Q78 86 81 87" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="2" stroke-linecap="round" fill="none"/>`}` +
    `<g data-part="look"><g data-part="eye">${eyes}</g></g>` +
    `<path d="${bl}M${br.slice(1)}" stroke="${INK}" stroke-width="5.6" stroke-linecap="round" fill="none"/>${hide.includes("mouth") ? "" : mouth}` +
    `<g data-part="hat">${gear.over ?? ""}</g></g>` +
    `<g data-part="extra">${gear.extra ?? ""}</g>`;

  const filter = (i: number, seed: number) =>
    `<filter id="${P}-dl-f${i}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="${seed}" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
    `<feTurbulence type="fractalNoise" baseFrequency=".7 .45" numOctaves="2" seed="${seed + 9}" result="g"/>` +
    `<feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 5 0 0 0 -.5" result="m"/>` +
    `<feComposite in="d" in2="m" operator="in"/></filter>`;
  const body = "M26 152C28 128 48 118 80 118C112 118 132 128 134 152Z";
  const defs = `<clipPath id="${uid}t"><path d="${body}"/></clipPath>${filter(0, 3)}${filter(1, 11)}${filter(2, 23)}`;
  const frames = [0, 1, 2].map((i) => `<g data-part="frame" data-f="${i}" filter="url(#${P}-dl-f${i})"${i ? ' opacity="0"' : ""}>${art}</g>`).join("");

  const paper = t("#FAF6EE");
  const shapes = { circle: '<circle cx="80" cy="80" r="76"/>', squircle: '<rect x="6" y="6" width="148" height="148" rx="42"/>', square: '<rect x="4" y="4" width="152" height="152" rx="30"/>' };
  const tileShape = tile === "none" ? "" : shapes[tile].replace("/>", ` fill="${paper}"/>`);
  const placed = tile === "none" ? frames : `<g clip-path="url(#${uid}c)">${frames}</g>`;
  const clipDef = tile === "none" ? "" : `<clipPath id="${uid}c">${shapes[tile]}</clipPath>`;

  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "doodles",
    [`${data}-doodle`]: doodle.id,
    [`${data}-motion`]: motion,
    [`${data}-phase`]: String(hashSeed(`${doodle.seed}::${doodle.id}::phase`) % 6),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || doodle.name : undefined;
  return { doodle, viewBox: "0 0 160 160", motion, dataAttributes, innerMarkup: `<defs>${defs}${clipDef}</defs>${tileShape}${placed}`, titleText };
}

/** The rules for Doodles: the boil, a swaying head, blinking, breathing and a floating extra. */
export function buildDoodlesStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const R = `[data-${P}="doodles"]`;
  const part = (n: string) => `[data-part="${n}"]`;
  const motion = (m: string) => `[data-${P}-motion="${m}"]`;
  const css =
    `${R}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    `${R} ${part("head")}{transform-box:view-box;transform-origin:80px 122px;rotate:calc(var(--${P}-nx,0)*3deg);translate:calc(var(--${P}-nx,0)*2px) calc(var(--${P}-ny,0)*1.2px)}` +
    `${R} ${part("body")}{transform-box:view-box;transform-origin:80px 152px}` +
    `${R} ${part("hat")}{transform-box:view-box;transform-origin:80px 60px}` +
    `${R} ${part("eye")}{transform-box:fill-box;transform-origin:center}` +
    `${R} ${part("look")}{translate:calc(var(--${P}-nx,0)*2.4px) calc(var(--${P}-ny,0)*1.6px)}` +
    `${R} ${part("extra")}{transform-box:fill-box;transform-origin:center}` +
    `${R}[data-${P}-interactive]{cursor:pointer}` +
    [0, 1, 2, 3, 4, 5].map((i) => `${R}[data-${P}-phase="${i}"]{--${P}-dl:-${(i * 0.6).toFixed(1)}s}`).join("");

  const looping = (s: string) => {
    const delay = `animation-delay:var(--${P}-dl,0s)`;
    return (
      `${s} ${part("frame")}[data-f="0"]{animation:${P}-dl-f0 .66s steps(1,end) infinite}` +
      `${s} ${part("frame")}[data-f="1"]{animation:${P}-dl-f1 .66s steps(1,end) infinite}` +
      `${s} ${part("frame")}[data-f="2"]{animation:${P}-dl-f2 .66s steps(1,end) infinite}` +
      `${s} ${part("head")}{animation:${P}-dl-sway 4.2s ease-in-out infinite;${delay}}` +
      `${s} ${part("hat")}{animation:${P}-dl-hat 4.2s ease-in-out infinite;animation-delay:calc(var(--${P}-dl,0s) - .25s)}` +
      `${s} ${part("body")}{animation:${P}-dl-breathe 4.2s ease-in-out infinite;${delay}}` +
      `${s} ${part("eye")}{animation:${P}-dl-blink 4.8s ease-in-out infinite;${delay}}` +
      `${s} ${part("extra")}{animation:${P}-dl-float 3s ease-in-out infinite;${delay}}`
    );
  };
  const reacting = (s: string) =>
    `${s}:is(:hover,:focus-visible) ${part("head")}{animation:${P}-dl-nod .8s ease-in-out infinite}` +
    `${s}:is(:hover,:focus-visible) ${part("extra")}{animation-duration:1.4s}` +
    `${s}[data-${P}-pop][data-${P}-pop] ${part("body")}{animation:${P}-dl-pop .6s ease-out}`;

  const scoped: string[] = [];
  if (motions.includes("auto") || motions.includes("hover")) {
    const loops = [motions.includes("auto") && motion("auto"), motions.includes("hover") && `${motion("hover")}:is(:hover,:focus-visible)`].filter(Boolean).join(",");
    const reacts = [motions.includes("auto") && motion("auto"), motions.includes("hover") && motion("hover")].filter(Boolean).join(",");
    scoped.push(`@media (prefers-reduced-motion:no-preference){${looping(`${R}:is(${loops})`)}${reacting(`${R}:is(${reacts})`)}}`);
  }
  if (motions.includes("always")) scoped.push(looping(`${R}${motion("always")}`) + reacting(`${R}${motion("always")}`));
  if (!scoped.length) return css;
  return (
    css + scoped.join("") +
    `@keyframes ${P}-dl-f0{0%{opacity:1}33.33%{opacity:0}100%{opacity:0}}` +
    `@keyframes ${P}-dl-f1{0%{opacity:0}33.33%{opacity:1}66.66%{opacity:0}100%{opacity:0}}` +
    `@keyframes ${P}-dl-f2{0%{opacity:0}66.66%{opacity:1}100%{opacity:1}}` +
    `@keyframes ${P}-dl-sway{0%,100%{transform:rotate(-2.4deg) translateY(0)}50%{transform:rotate(2.4deg) translateY(-1.8px)}}` +
    `@keyframes ${P}-dl-hat{0%,100%{transform:rotate(1.4deg)}50%{transform:rotate(-1.4deg) translateY(-.8px)}}` +
    `@keyframes ${P}-dl-breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.025)}}` +
    `@keyframes ${P}-dl-blink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}` +
    `@keyframes ${P}-dl-float{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4px) rotate(3deg)}}` +
    `@keyframes ${P}-dl-nod{0%,100%{transform:rotate(-4deg) translateY(0)}25%{transform:rotate(0) translateY(3px)}50%{transform:rotate(4deg) translateY(0)}75%{transform:rotate(0) translateY(3px)}}` +
    `@keyframes ${P}-dl-pop{0%{transform:scale(1)}30%{transform:scale(1.07,.92)}60%{transform:scale(.97,1.05)}100%{transform:scale(1)}}`
  );
}
export const doodlesCssForMotion = (motion: AvatarMotion): string => buildDoodlesStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A doodle as an SVG string. */
export function renderDoodlesSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderDoodlesOptions = {}): string {
  const built = buildDoodlesSvg(options);
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${doodlesCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
