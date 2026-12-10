import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { brushPath } from "@/lib/catalogue";
import { publishedBrushIds, siteUrl } from "@/lib/public-catalogue";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const ids = await publishedBrushIds();
  return ["/", "/past-orders", ...ids.map(brushPath)].map(path=>({url:siteUrl + path}));
}
