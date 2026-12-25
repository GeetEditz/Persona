/**
 * persona-avatars/moods: twenty bold, animated faces, opt-in. Plain SVG and CSS, so there is no client
 * component: a Mood never hydrates, and it works in server components as it is.
 */
import type { SVGProps } from "react";
import { escapeXml } from "./engine/color.js";
import { buildMoodsSvg, moodsCssForMotion, type MoodsOptions } from "./engine/moods.js";
import MoodClient from "./react/mood-client.js";

export interface MoodAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "title">, MoodsOptions {
  size?: number | string;
  /** Eyes follow the pointer, and a click makes it hop. */
  interactive?: boolean;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="moods"` reads naturally; this component only draws Moods faces. */
  variant?: "moods";
}

export function MoodAvatar(props: MoodAvatarProps) {
  if (props.interactive || props.onClick) return <MoodClient {...props} />;
  const { size = 40, name, avatar, motion, tile, palette, title, embedStyles = true, nonce, variant, interactive, ...rest } = props;
  void variant;
  void interactive;
  const built = buildMoodsSvg({ name, avatar, motion, tile, palette, title });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${moodsCssForMotion(built.motion)}</style>` : "";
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

export default MoodAvatar;
export {
  MOODS, MOOD_PALETTES, MOOD_TILES, recolour, buildMoodsStylesheet, buildMoodsSvg, moodsCssForMotion, renderMoodsSvg, resolveMood,
  type MoodId, type MoodPalette, type MoodTile, type MoodsOptions, type RenderMoodsOptions,
} from "./engine/moods.js";
