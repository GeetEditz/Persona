import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { Resvg } from "@resvg/resvg-js";
import { BLIP_STATES, renderBlipSvg, resolveBlip, type BlipAgent, type BlipState } from "persona-avatars/blips/core";
import { renderAvatarSvg, resolveAvatar } from "persona-avatars/core";
import { renderPresenceSvg, resolvePresence } from "persona-avatars/presence/core";
import { parseColors, parseMotion, parseShape, parseSize, parseState } from "@/lib/avatar-api";

export const runtime = "nodejs";

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const format = params.get("format")?.trim().toLowerCase() || "svg";
  if (format !== "svg" && format !== "png") {
    return Response.json({ error: "format must be svg or png (gif is not available yet)" }, { status: 400 });
  }
  const pack = (params.get("pack") ?? params.get("variant"))?.trim().toLowerCase();
  if (pack && pack !== "all" && pack !== "executive" && pack !== "blips" && pack !== "presence") {
    return Response.json({ error: "pack must be executive, blips or presence" }, { status: 400 });
  }
  const agent = params.get("agent")?.trim().toLowerCase() as BlipAgent | undefined;
  const presence = pack === "presence" || Boolean(params.get("avatar")?.trim().toLowerCase().startsWith("presence/"));
  const blips = !presence && pack === "blips" || Boolean(agent) || Boolean(params.get("avatar")?.trim().toLowerCase().startsWith("blips/"));

  const rawTitle = params.get("title");
  const options = {
    name: params.get("name")?.slice(0, 120) || undefined,
    avatar: params.get("avatar")?.slice(0, 80) || undefined,
    size: parseSize(params.get("size")),
    shape: parseShape(params.get("shape")),
    colors: parseColors(params.get("colors"), params.get("palette")),
    background: params.get("background")?.slice(0, 40) || undefined,
    state: parseState(params.get("state")),
    motion: format === "png" ? ("off" as const) : parseMotion(params.get("motion")),
    title: rawTitle === "false" || rawTitle === "0" ? false : rawTitle === null || rawTitle === "true" || rawTitle === "1" ? true : rawTitle.slice(0, 120),
  };

  const blip = { ...options, agent, state: BLIP_STATES.find((s: BlipState) => s === params.get("state")?.trim().toLowerCase()) };
  // A PNG is drawn by resvg, which has the filter but no stylesheet; an SVG carries both.
  const svg = presence
    ? renderPresenceSvg({ name: options.name, avatar: options.avatar, size: options.size, motion: options.motion, title: options.title, badge: params.get("badge") !== "false" && params.get("badge") !== "0", embedStyles: format === "svg" })
    : blips
    ? renderBlipSvg({ ...blip, embedStyles: format === "svg", flat: false })
    : renderAvatarSvg({ ...options, embedStyles: format === "svg" });
  const body = format === "png"
    ? Uint8Array.from(new Resvg(svg, { fitTo: { mode: "width", value: options.size }, font: { loadSystemFonts: false } }).render().asPng())
    : svg;

  const etag = `"${createHash("sha256").update(body).digest("base64url").slice(0, 20)}"`;
  const headers: Record<string, string> = {
    "Content-Type": format === "png" ? "image/png" : "image/svg+xml; charset=utf-8",
    // Art can change between releases, so revalidate rather than cache forever.
    "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    "Access-Control-Allow-Origin": "*",
    "X-Content-Type-Options": "nosniff",
    ETag: etag,
  };
  if (format === "svg") headers["Content-Security-Policy"] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  if (params.get("download") === "1") {
    headers["Content-Disposition"] = `attachment; filename="persona-${presence ? resolvePresence(options).id : blips ? resolveBlip(blip).id : resolveAvatar(options).slug}.${format}"`;
  }
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(body, { headers });
}
