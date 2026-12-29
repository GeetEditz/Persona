/**
 * persona-avatars/gems: twenty cut stones that catch the light, opt-in. Plain SVG and CSS, so there is no client
 * component: a Gem never hydrates, and it works in server components as it is.
 */
import type { SVGProps } from "react";
import { escapeXml } from "./engine/color.js";
import { buildGemsSvg, gemsCssForMotion, type GemsOptions } from "./engine/gems.js";
import GemClient from "./react/gem-client.js";

export interface GemAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "title">, GemsOptions {
  size?: number | string;
  /** The light follows the pointer, and a click makes the stone hop. */
  interactive?: boolean;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="gems"` reads naturally; this component only draws Gems. */
  variant?: "gems";
}

export function GemAvatar(props: GemAvatarProps) {
  if (props.interactive || props.onClick) return <GemClient {...props} />;
  const { size = 40, name, avatar, motion, tile, palette, title, embedStyles = true, nonce, variant, interactive, ...rest } = props;
  void variant;
  void interactive;
  const built = buildGemsSvg({ name, avatar, motion, tile, palette, title });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${gemsCssForMotion(built.motion)}</style>` : "";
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

export default GemAvatar;
export {
  GEMS, GEM_PALETTES, GEM_TILES, tint, buildGemsStylesheet, buildGemsSvg, gemsCssForMotion, renderGemsSvg, resolveGem,
  type GemId, type GemPalette, type GemTile, type GemsOptions, type RenderGemsOptions,
} from "./engine/gems.js";
