"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { BRAND } from "../brand.js";
import { escapeXml } from "../engine/color.js";
import { buildMarkSvg, markCssForMotion } from "../engine/mark.js";
import { cssForMotion } from "../engine/serialize.js";
import { trackPointer } from "../engine/tracker.js";
import type { PersonaMarkProps } from "../mark.js";
import { useAvatarConfig } from "./config.js";
import { useHydrated, useSharedStyle } from "./style-registry.js";
import { usePop } from "./use-pop.js";

let introPlayed = false;

export default function MarkClient(props: PersonaMarkProps) {
  const {
    size = 40, motion, state, theme, amplitude, background, title, interactive = false, intro = false,
    embedStyles, nonce, onClick, onKeyDown, ...svgProps
  } = props;
  const config = useAvatarConfig();
  const embed = embedStyles ?? config.embedStyles ?? true;
  const styleNonce = nonce ?? config.nonce;
  const hydrated = useHydrated();
  const ref = useRef<SVGSVGElement>(null);
  const pop = usePop(ref);
  const [arriving] = useState(() => intro === "replay" || (intro === true && !introPlayed));
  const built = buildMarkSvg({ motion, state, theme, amplitude, background, title });

  useSharedStyle(embed === true && hydrated, built.motion, cssForMotion(built.motion), styleNonce);
  useSharedStyle(embed === true && hydrated, `mark-${built.motion}`, markCssForMotion(built.motion), styleNonce);

  useEffect(() => {
    if (arriving) introPlayed = true;
  }, [arriving]);

  useEffect(() => {
    if (!interactive || !ref.current) return;
    return trackPointer(ref.current, built.motion);
  }, [interactive, built.motion]);

  const inline = embed === "inline" || (embed === true && !hydrated)
    ? `<style${styleNonce ? ` nonce="${escapeXml(styleNonce)}"` : ""}>${built.css()}</style>`
    : "";
  const label = title ?? (interactive ? BRAND.name : undefined);

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={built.viewBox}
      width={size}
      height={size}
      fill="none"
      {...built.dataAttributes}
      {...{
        [`data-${BRAND.prefix}-interactive`]: interactive ? "" : undefined,
        [`data-${BRAND.prefix}-intro`]: arriving ? "" : undefined,
      }}
      role={interactive && onClick ? "button" : label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      tabIndex={interactive ? 0 : undefined}
      {...svgProps}
      onClick={(event: MouseEvent<SVGSVGElement>) => {
        if (interactive) pop();
        onClick?.(event);
      }}
      onKeyDown={(event: KeyboardEvent<SVGSVGElement>) => {
        if (interactive && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          if (!event.repeat) event.currentTarget.dispatchEvent(new globalThis.MouseEvent("click", { bubbles: true }));
        }
        onKeyDown?.(event);
      }}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${escapeXml(title)}</title>` : "") + inline + built.innerMarkup }}
    />
  );
}
