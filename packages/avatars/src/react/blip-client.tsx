"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type MouseEvent } from "react";
import type { BlipAvatarProps } from "../blips.js";
import { BRAND } from "../brand.js";
import { blipCssForMotion, buildBlipSvg } from "../engine/blips.js";
import { escapeXml } from "../engine/color.js";
import { trackPointer } from "../engine/tracker.js";
import { useAvatarConfig } from "./config.js";
import { useHydrated, useSharedStyle } from "./style-registry.js";
import { usePop } from "./use-pop.js";

export default function BlipClient(props: BlipAvatarProps) {
  const {
    size = 40, name, avatar, agent, motion, state, amplitude, title, flat, interactive = false,
    embedStyles, nonce, variant, onClick, onKeyDown, ...svgProps
  } = props;
  void variant;
  const config = useAvatarConfig();
  const embed = embedStyles ?? config.embedStyles ?? true;
  const styleNonce = nonce ?? config.nonce;
  const hydrated = useHydrated();
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const pop = usePop(ref);
  const built = buildBlipSvg({ name, avatar, agent, motion, state, amplitude, title, flat: flat ?? embed === false, idPrefix: `${BRAND.prefix}${id}` });

  useSharedStyle(embed === true && hydrated, `blip-${built.motion}`, blipCssForMotion(built.motion), styleNonce);

  useEffect(() => {
    if (!interactive || !ref.current) return;
    return trackPointer(ref.current, built.motion);
  }, [interactive, built.motion]);

  const inline = embed === "inline" || (embed === true && !hydrated)
    ? `<style${styleNonce ? ` nonce="${escapeXml(styleNonce)}"` : ""}>${blipCssForMotion(built.motion)}</style>`
    : "";

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={built.viewBox}
      width={size}
      height={size}
      fill="none"
      {...built.dataAttributes}
      {...{ [`data-${BRAND.prefix}-interactive`]: interactive ? "" : undefined }}
      role="button"
      aria-label={built.titleText ?? `${built.blip.name}, ${built.blip.agent} agent`}
      tabIndex={0}
      {...svgProps}
      onClick={(event: MouseEvent<SVGSVGElement>) => {
        if (interactive) pop();
        onClick?.(event);
      }}
      onKeyDown={(event: KeyboardEvent<SVGSVGElement>) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!event.repeat) event.currentTarget.dispatchEvent(new globalThis.MouseEvent("click", { bubbles: true }));
        }
        onKeyDown?.(event);
      }}
      dangerouslySetInnerHTML={{ __html: (built.titleText ? `<title>${escapeXml(built.titleText)}</title>` : "") + inline + built.innerMarkup }}
    />
  );
}
