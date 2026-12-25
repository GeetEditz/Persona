import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/library", "/blips", "/moods", "/presence", "/docs", "/docs/executive"].map((path) => ({ url: `${SITE_URL}${path}` }));
}
