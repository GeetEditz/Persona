import type { SVGProps } from "react";
import { BRAND } from "./brand.js";
import { escapeXml } from "./engine/color.js";
import { frameMark, isControlled, type FrameControls } from "./engine/frame.js";
import { buildMarkSvg, type MarkOptions } from "./engine/mark.js";
import MarkClient from "./react/mark-client.js";

export interface PersonaMarkProps extends Omit<SVGProps<SVGSVGElement>, "color" | "children" | "title" | "width" | "height" | "amplitude">, MarkOptions, FrameControls {
  /** Eyes follow the pointer, the blob leans, click and keyboard wink. */
  interactive?: boolean;
  /** Arrival animation: true plays on the first page load, "replay" on every mount. */
  intro?: boolean | "replay";
  embedStyles?: boolean;
  nonce?: string;
}

/**
 * The brand mark. Without `interactive` or `intro` it is plain SVG and CSS: nothing hydrates.
 * No "use client" here on purpose.
 */
export function PersonaMark(props: PersonaMarkProps) {
  if (isControlled(props)) return <MarkFrame {...props} />;
  if (props.interactive || props.intro) return <MarkClient {...props} />;
  const { size = 40, motion, state, theme, amplitude, background, title, embedStyles = true, nonce, ...rest } = props;
  const svgProps = { ...rest };
  delete svgProps.interactive;
  delete svgProps.intro;
  const built = buildMarkSvg({ motion, state, theme, amplitude, background, title });
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${built.css()}</style>` : "";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={built.viewBox}
      width={size}
      height={size}
      fill="none"
      {...built.dataAttributes}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      {...svgProps}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${escapeXml(title)}</title>` : "") + style + built.innerMarkup }}
    />
  );
}

/** A still of the mark at `time`; with `intro`, a still of its arrival. */
function MarkFrame(props: PersonaMarkProps) {
  const { size = 40, state, theme, amplitude, background, title, time, lookAt, smile, blink, intro, ...rest } = props;
  const svgProps = { ...rest };
  for (const key of ["motion", "interactive", "embedStyles", "nonce"] as const) delete svgProps[key];
  const frame = frameMark({ state, theme, amplitude, background, time, lookAt, smile, blink, intro: Boolean(intro) });
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={frame.viewBox}
      width={size}
      height={size}
      fill="none"
      overflow="visible"
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      {...svgProps}
      dangerouslySetInnerHTML={{ __html: frame.innerMarkup }}
    />
  );
}

export const MARK_NAME = BRAND.name;
export default PersonaMark;
export { MARK_COLORS, MARK_STATES, renderMarkSvg, type MarkOptions, type MarkState, type MarkTheme } from "./engine/mark.js";
