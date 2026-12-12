"use client";

import {
  forwardRef, useCallback, useEffect, useId, useMemo, useRef, useState,
  type ImgHTMLAttributes, type KeyboardEvent, type MouseEvent, type SVGProps, type SyntheticEvent,
} from "react";
import { BRAND } from "../brand.js";
import { escapeXml } from "../engine/color.js";
import { mouthLevel } from "../engine/compose.js";
import { frameAvatar, isControlled, type FrameControls } from "../engine/frame.js";
import { resolveShape } from "../engine/resolve.js";
import { buildAvatarSvg, type AvatarBaseOptions } from "../engine/serialize.js";
import { trackPointer } from "../engine/tracker.js";
import type { AvatarPackData } from "../engine/types.js";
import { useAvatarConfig } from "./config.js";
import { useHydrated, useSharedStyle } from "./style-registry.js";
import { usePop } from "./use-pop.js";

export interface AvatarProps
  extends Omit<SVGProps<SVGSVGElement>, "name" | "color" | "children" | "title" | "width" | "height" | "amplitude">,
    Omit<AvatarBaseOptions, "idPrefix">,
    FrameControls {
  /** Eye tracking, click and keyboard nod. */
  interactive?: boolean;
  /** Photo URL. Falls back to the avatar if missing or broken. */
  src?: string | null;
  alt?: string;
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "width" | "height">;
  onImageError?: (event: SyntheticEvent<HTMLImageElement>) => void;
  embedStyles?: boolean | "inline";
}

export function createAvatarComponent<P extends AvatarProps = AvatarProps>(pack: AvatarPackData, displayName: string) {
  const AvatarComponent = forwardRef<SVGSVGElement, P>(function PersonaAvatar(props, forwardedRef) {
    const {
      name, variant, avatar, parts, size = 40, colors, shape, square, motion = "auto", state = "idle",
      amplitude, interactive = false, background, title = false, embedStyles, nonce,
      src, alt, imgProps, onImageError, className, style, onClick, onKeyDown,
      time, lookAt, smile, blink, ...svgProps
    } = props as AvatarProps;

    const config = useAvatarConfig();
    const embed = embedStyles ?? config.embedStyles ?? true;
    const styleNonce = nonce ?? config.nonce;
    const hydrated = useHydrated();
    const reactId = useId();
    const svgRef = useRef<SVGSVGElement | null>(null);
    const nod = usePop(svgRef);
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = Boolean(src) && failedSrc !== src;
    // Frame controls make the component a still of that moment: no stylesheet, no listeners.
    const controls: FrameControls = { time, lookAt, smile, blink };
    const controlled = isControlled(controls);

    // Only baked (motion="off") markup depends on the state, so other changes leave the DOM in place.
    const bakedState = motion === "off" ? state : "idle";
    const bakedAmplitude = motion === "off" ? amplitude : undefined;
    const partsKey = JSON.stringify(parts);
    const colorsKey = JSON.stringify(colors);
    const built = useMemo(
      () => buildAvatarSvg(
        pack,
        {
          name, variant, avatar, parts, colors, shape, square, background, motion, title,
          state: bakedState, amplitude: bakedAmplitude, idPrefix: `${BRAND.prefix}${reactId}`,
        },
        embed !== false,
      ),
      // parts and colors are compared by value: callers often pass fresh literals.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [name, variant, avatar, partsKey, colorsKey, shape, square, background, motion, title, bakedState, bakedAmplitude, embed, reactId],
    );

    useSharedStyle(!controlled && !showImage && embed === true && hydrated, motion, built.css, styleNonce);

    useEffect(() => {
      const el = svgRef.current;
      if (!interactive || controlled || !el) return;
      return trackPointer(el, motion);
    }, [interactive, motion, showImage, controlled]);

    const handleClick = useCallback((event: MouseEvent<SVGSVGElement>) => {
      if (interactive) nod();
      onClick?.(event);
    }, [interactive, nod, onClick]);

    const handleKeyDown = useCallback((event: KeyboardEvent<SVGSVGElement>) => {
      if (interactive && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        if (!event.repeat) event.currentTarget.dispatchEvent(new globalThis.MouseEvent("click", { bubbles: true }));
      }
      onKeyDown?.(event);
    }, [interactive, onKeyDown]);

    const handleRef = useCallback((node: SVGSVGElement | null) => {
      svgRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    }, [forwardedRef]);

    // Server markup and the first client render carry their own <style>; after that the shared one is used.
    const posed = controlled ? frameAvatar(built, { ...controls, state, amplitude }) : built;
    const inlineCss = controlled ? "" : embed === "inline" || (embed === true && !hydrated) ? built.css : "";
    const html = useMemo(() => {
      const titleTag = built.titleText ? `<title>${escapeXml(built.titleText)}</title>` : "";
      const nonceAttr = styleNonce ? ` nonce="${escapeXml(styleNonce)}"` : "";
      return { __html: `${titleTag}${inlineCss ? `<style${nonceAttr}>${inlineCss}</style>` : ""}${posed.innerMarkup}` };
    }, [built, posed.innerMarkup, inlineCss, styleNonce]);

    if (showImage && src) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          {...imgProps}
          src={src}
          alt={alt ?? built.titleText ?? name ?? ""}
          width={size}
          height={size}
          className={[imgProps?.className, className].filter(Boolean).join(" ") || undefined}
          style={style}
          {...{ [`data-${BRAND.prefix}`]: "photo", [`data-${BRAND.prefix}-shape`]: resolveShape(shape, square) }}
          onError={(event) => {
            setFailedSrc(src);
            imgProps?.onError?.(event);
            onImageError?.(event);
          }}
        />
      );
    }

    const level = mouthLevel(amplitude);
    const clickable = interactive && Boolean(onClick);
    const label = built.titleText ?? (interactive ? built.resolved.name : undefined);
    return (
      <svg
        ref={handleRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={built.viewBox}
        width={size}
        height={size}
        fill="none"
        {...posed.dataAttributes}
        {...(controlled ? {} : {
          [`data-${BRAND.prefix}-state`]: state,
          [`data-${BRAND.prefix}-mouth`]: level,
          [`data-${BRAND.prefix}-interactive`]: interactive ? "" : undefined,
        })}
        role={clickable ? "button" : label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        tabIndex={interactive ? 0 : undefined}
        {...svgProps}
        className={className}
        style={style}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        dangerouslySetInnerHTML={html}
      />
    );
  });

  AvatarComponent.displayName = displayName;
  return AvatarComponent;
}
