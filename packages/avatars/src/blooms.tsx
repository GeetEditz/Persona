/**
 * persona-avatars/blooms: twenty flowers, seen from above, opt-in. Plain SVG and CSS, so there is no client
 * component: a Bloom never hydrates, and it works in server components as it is.
 */
import type { SVGProps } from "react";
import { escapeXml } from "./engine/color.js";
import { buildBloomsSvg, bloomsCssForMotion, type BloomsOptions } from "./engine/blooms.js";
import BloomClient from "./react/bloom-client.js";

export interface BloomAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "title">, BloomsOptions {
  size?: number | string;
  /** The flower leans toward the pointer, and a click makes it bloom. */
  interactive?: boolean;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="blooms"` reads naturally; this component only draws Blooms. */
  variant?: "blooms";
}

export function BloomAvatar(props: BloomAvatarProps) {
  if (props.interactive || props.onClick) return <BloomClient {...props} />;
  const { size = 40, name, avatar, motion, tile, palette, title, embedStyles = true, nonce, variant, interactive, ...rest } = props;
  void variant;
  void interactive;
  const built = buildBloomsSvg({ name, avatar, motion, tile, palette, title });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${bloomsCssForMotion(built.motion)}</style>` : "";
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

export default BloomAvatar;
export {
  BLOOMS, BLOOM_PALETTES, BLOOM_TILES, bloomTint, buildBloomsStylesheet, buildBloomsSvg, bloomsCssForMotion, renderBloomsSvg, resolveBloom,
  type BloomId, type BloomPalette, type BloomTile, type BloomsOptions, type RenderBloomsOptions,
} from "./engine/blooms.js";
