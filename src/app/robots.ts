import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/public-catalogue";

export default function robots(): MetadataRoute.Robots {
  return {rules:{userAgent:"*",allow:"/",disallow:["/api/","/workshop/"]},sitemap:siteUrl + "/sitemap.xml"};
}
