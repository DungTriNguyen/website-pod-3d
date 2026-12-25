import type { MetadataRoute } from "next";
import { site } from "@/shared/config/site";
import { sitemapEntries } from "@/views/sitemap";

export const dynamic = "force-static";
/** Chặn Google (site.indexable = false) thì để trống. */
export default function sitemap(): MetadataRoute.Sitemap {
  return site.indexable ? sitemapEntries() : [];
}
