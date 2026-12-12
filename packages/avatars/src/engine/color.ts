const SAFE_COLOR_RE = /^(?:#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\([0-9a-zA-Z\s.,%/+-]+\)|[a-zA-Z]{3,24})$/;

/** Returns the colour only if it is safe to interpolate into SVG markup. */
export function sanitizeCssColor(color: string | undefined): string | undefined {
  const value = typeof color === "string" ? color.trim() : "";
  return value && SAFE_COLOR_RE.test(value) ? value : undefined;
}

export function darkenHex(color: string, amount: number): string | undefined {
  const match = /^#([0-9a-fA-F]{6})$/.exec(color);
  if (!match) return undefined;
  const n = parseInt(match[1], 16);
  const channel = (shift: number) => Math.round(((n >> shift) & 255) * (1 - amount)).toString(16).padStart(2, "0");
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

export function escapeXml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
