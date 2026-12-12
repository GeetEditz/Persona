import type { NextRequest } from "next/server";
import catalog from "@persona/avatars/catalog";
import { renderAvatarSvg } from "@persona/avatars/core";
import { parseColors, parseShape } from "@/lib/avatar-api";
import { createZip } from "@/lib/zip";

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const shape = parseShape(params.get("shape"));
  const colors = parseColors(null, params.get("palette"));
  const files = catalog.map((a) => ({
    name: `${a.pack}/${a.slug}.svg`,
    content: renderAvatarSvg({ avatar: a.id, name: a.name, size: 320, shape, colors }),
  }));
  return new Response(createZip(files), {
    headers: { "Content-Type": "application/zip", "Content-Disposition": 'attachment; filename="persona-avatars.zip"' },
  });
}
