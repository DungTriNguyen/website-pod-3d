import type { MetadataRoute } from "next";
import { site } from "@/shared/config/site";
import { absoluteUrl } from "@/shared/lib/utils";

export const dynamic = "force-static";
/** Trang nào không cho lên Google thì mang thẻ noindex; ở đây vẫn cho đọc để Google thấy được thẻ đó. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(site.indexable && { sitemap: absoluteUrl("/sitemap.xml") }),
  };
}
