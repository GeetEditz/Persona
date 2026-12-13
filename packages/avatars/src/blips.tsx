/**
 * persona-avatars/blips: agent mascots, opt-in. No "use client" here on purpose: without `interactive`
 * or `onClick` a Blip is plain SVG and CSS, and nothing hydrates.
 */
import { useId, type SVGProps } from "react";
import { BRAND } from "./brand.js";
import { blipCssForMotion, buildBlipSvg, type BlipOptions } from "./engine/blips.js";
import { escapeXml } from "./engine/color.js";
import BlipClient from "./react/blip-client.js";

export interface BlipAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "amplitude" | "title">, Omit<BlipOptions, "idPrefix"> {
  size?: number | string;
  /** Eyes follow the pointer; click, Enter or Space makes it hop. */
  interactive?: boolean;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="blips"` reads naturally; this component only draws Blips. */
  variant?: "blips";
}

export function BlipAvatar(props: BlipAvatarProps) {
  const id = useId();
  if (props.interactive || props.onClick) return <BlipClient {...props} />;
  const { size = 40, name, avatar, agent, motion, state, amplitude, title, flat, embedStyles = true, nonce, variant, interactive, ...rest } = props;
  void variant;
  void interactive;
  const built = buildBlipSvg({ name, avatar, agent, motion, state, amplitude, title, flat: flat ?? !embedStyles, idPrefix: `${BRAND.prefix}${id}` });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${blipCssForMotion(built.motion)}</style>` : "";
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

export default BlipAvatar;
export {
  BLIPS, BLIP_STATES, buildBlipStylesheet, buildBlipSvg, renderBlipSvg, resolveBlip,
  type BlipAgent, type BlipId, type BlipOptions, type BlipState, type RenderBlipOptions,
} from "./engine/blips.js";
