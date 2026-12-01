import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/url";

// /robots.txt: everything public is crawlable; admin, setup, APIs and internal search results are not.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/setup", "/api/", "/search"] }],
    sitemap: siteUrl("/sitemap.xml"),
    host: siteUrl(""),
  };
}
