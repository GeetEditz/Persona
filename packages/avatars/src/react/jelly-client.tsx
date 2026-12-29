"use client";

import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";
import type { JellyAvatarProps } from "../jellies.js";
import { BRAND } from "../brand.js";
import { escapeXml } from "../engine/color.js";
import { buildJelliesSvg, jelliesCssForMotion } from "../engine/jellies.js";
import { trackPointer } from "../engine/tracker.js";
import { useAvatarConfig } from "./config.js";
import { useHydrated, useSharedStyle } from "./style-registry.js";
import { usePop } from "./use-pop.js";

export default function JellyClient(props: JellyAvatarProps) {
  const { size = 40, name, avatar, motion, tile, palette, title, interactive = false, embedStyles, nonce, variant, onClick, onKeyDown, ...svgProps } = props;
  void variant;
  const config = useAvatarConfig();
  const embed = embedStyles ?? config.embedStyles ?? true;
  const styleNonce = nonce ?? config.nonce;
  const hydrated = useHydrated();
  const ref = useRef<SVGSVGElement>(null);
  const pop = usePop(ref);
  const built = buildJelliesSvg({ name, avatar, motion, tile, palette, title });

  useSharedStyle(embed === true && hydrated, `jellies-${built.motion}`, jelliesCssForMotion(built.motion), styleNonce);

  useEffect(() => {
    if (!interactive || !ref.current) return;
    return trackPointer(ref.current, built.motion === "off" ? "always" : built.motion);
  }, [interactive, built.motion]);

  const inline = embed === "inline" || (embed === true && !hydrated)
    ? `<style${styleNonce ? ` nonce="${escapeXml(styleNonce)}"` : ""}>${jelliesCssForMotion(built.motion)}</style>`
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
      role={onClick || interactive ? "img" : undefined}
      aria-label={built.titleText ?? (interactive ? built.jelly.name : undefined)}
      {...svgProps}
      onClick={(event: MouseEvent<SVGSVGElement>) => {
        if (interactive) pop();
        onClick?.(event);
      }}
      onKeyDown={(event: KeyboardEvent<SVGSVGElement>) => onKeyDown?.(event)}
      dangerouslySetInnerHTML={{ __html: (built.titleText ? `<title>${escapeXml(built.titleText)}</title>` : "") + inline + built.innerMarkup }}
    />
  );
}
