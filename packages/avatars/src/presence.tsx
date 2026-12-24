/**
 * persona-avatars/presence: faces for people at work, opt-in. Plain SVG and CSS, so there is no client
 * component: a Presence face never hydrates, and it works in server components as it is.
 */
import { useId, type SVGProps } from "react";
import { BRAND } from "./brand.js";
import { escapeXml } from "./engine/color.js";
import { buildPresenceSvg, presenceCssForMotion, type PresenceOptions } from "./engine/presence.js";

export interface PresenceAvatarProps extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "width" | "height" | "title">, Omit<PresenceOptions, "idPrefix"> {
  size?: number | string;
  embedStyles?: boolean;
  nonce?: string;
  /** Accepted so `variant="presence"` reads naturally; this component only draws Presence faces. */
  variant?: "presence";
}

export function PresenceAvatar({ size = 40, name, avatar, motion, badge, title, embedStyles = true, nonce, variant, ...rest }: PresenceAvatarProps) {
  const id = useId();
  void variant;
  const built = buildPresenceSvg({ name, avatar, motion, badge, title, idPrefix: `${BRAND.prefix}${id}` });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${presenceCssForMotion(built.motion)}</style>` : "";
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

export default PresenceAvatar;
export {
  PRESENCE, buildPresenceStylesheet, buildPresenceSvg, presenceCssForMotion, renderPresenceSvg, resolvePresence,
  type PresenceId, type PresenceOptions, type RenderPresenceOptions,
} from "./engine/presence.js";
