/**
 * persona-avatars/doodles: twelve hand-drawn little people that wobble like film, opt-in. Plain SVG and CSS, so there is no client
 * component: a Doodle never hydrates, and it works in server components as it is.
 */
import type { SVGProps } from "react";
import { escapeXml } from "./engine/color.js";
import { buildDoodlesSvg, doodlesCssForMotion, type DoodlesOptions } from "./engine/doodles.js";
import DoodleClient from "./react/doodle-client.js";

export interface DoodleAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "title">, DoodlesOptions {
  size?: number | string;
  /** The head leans toward the pointer, and a click makes it bounce. */
  interactive?: boolean;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="doodles"` reads naturally; this component only draws Doodles. */
  variant?: "doodles";
}

export function DoodleAvatar(props: DoodleAvatarProps) {
  if (props.interactive || props.onClick) return <DoodleClient {...props} />;
  const { size = 40, name, avatar, motion, tile, palette, title, embedStyles = true, nonce, variant, interactive, ...rest } = props;
  void variant;
  void interactive;
  const built = buildDoodlesSvg({ name, avatar, motion, tile, palette, title });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${doodlesCssForMotion(built.motion)}</style>` : "";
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

export default DoodleAvatar;
export {
  DOODLES, DOODLE_PALETTES, DOODLE_TILES, doodleTint, buildDoodlesStylesheet, buildDoodlesSvg, doodlesCssForMotion, renderDoodlesSvg, resolveDoodle,
  type DoodleId, type DoodlePalette, type DoodleTile, type DoodlesOptions, type RenderDoodlesOptions,
} from "./engine/doodles.js";
