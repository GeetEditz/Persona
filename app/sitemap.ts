import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/collections", "/explore", "/library", "/blips", "/moods", "/gems", "/blooms", "/planets", "/jellies", "/doodles", "/studio", "/presence", "/docs", "/docs/executive"].map((path) => ({ url: `${SITE_URL}${path}` }));
}
