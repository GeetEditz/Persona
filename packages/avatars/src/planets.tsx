/**
 * persona-avatars/planets: twenty worlds that turn and glow, opt-in. Plain SVG and CSS, so there is no client
 * component: a Planet never hydrates, and it works in server components as it is.
 */
import type { SVGProps } from "react";
import { escapeXml } from "./engine/color.js";
import { buildPlanetsSvg, planetsCssForMotion, type PlanetsOptions } from "./engine/planets.js";
import PlanetClient from "./react/planet-client.js";

export interface PlanetAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "title">, PlanetsOptions {
  size?: number | string;
  /** The light follows the pointer, and a click makes the planet pulse. */
  interactive?: boolean;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="planets"` reads naturally; this component only draws Planets. */
  variant?: "planets";
}

export function PlanetAvatar(props: PlanetAvatarProps) {
  if (props.interactive || props.onClick) return <PlanetClient {...props} />;
  const { size = 40, name, avatar, motion, tile, palette, title, embedStyles = true, nonce, variant, interactive, ...rest } = props;
  void variant;
  void interactive;
  const built = buildPlanetsSvg({ name, avatar, motion, tile, palette, title });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${planetsCssForMotion(built.motion)}</style>` : "";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={built.viewBox}
      width={size}
      height={size}
      fill="none"
      {...built.dataAttributes}
      role={built.titleText ? "img" : undefined}
      aria-label={built.titleText}
      aria-hidden={built.titleText ? undefined : true}
      {...rest}
      dangerouslySetInnerHTML={{ __html: (built.titleText ? `<title>${escapeXml(built.titleText)}</title>` : "") + style + built.innerMarkup }}
    />
  );
}

export default PlanetAvatar;
export {
  PLANETS, PLANET_PALETTES, PLANET_TILES, planetTint, buildPlanetsStylesheet, buildPlanetsSvg, planetsCssForMotion, renderPlanetsSvg, resolvePlanet,
  type PlanetId, type PlanetPalette, type PlanetTile, type PlanetsOptions, type RenderPlanetsOptions,
} from "./engine/planets.js";
