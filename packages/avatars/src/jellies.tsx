/**
 * persona-avatars/jellies: twelve glossy little jellies that squish and blink, opt-in. Plain SVG and CSS, so there is no client
 * component: a Jelly never hydrates, and it works in server components as it is.
 */
import type { SVGProps } from "react";
import { escapeXml } from "./engine/color.js";
import { buildJelliesSvg, jelliesCssForMotion, type JelliesOptions } from "./engine/jellies.js";
import JellyClient from "./react/jelly-client.js";

export interface JellyAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "title">, JelliesOptions {
  size?: number | string;
  /** The jelly looks toward the pointer, and a click makes it jump. */
  interactive?: boolean;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="jellies"` reads naturally; this component only draws Jellies. */
  variant?: "jellies";
}

export function JellyAvatar(props: JellyAvatarProps) {
  if (props.interactive || props.onClick) return <JellyClient {...props} />;
  const { size = 40, name, avatar, motion, tile, palette, title, embedStyles = true, nonce, variant, interactive, ...rest } = props;
  void variant;
  void interactive;
  const built = buildJelliesSvg({ name, avatar, motion, tile, palette, title });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${jelliesCssForMotion(built.motion)}</style>` : "";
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

export default JellyAvatar;
export {
  JELLIES, JELLY_PALETTES, JELLY_TILES, jellyTint, buildJelliesStylesheet, buildJelliesSvg, jelliesCssForMotion, renderJelliesSvg, resolveJelly,
  type JellyId, type JellyPalette, type JellyTile, type JelliesOptions, type RenderJelliesOptions,
} from "./engine/jellies.js";
