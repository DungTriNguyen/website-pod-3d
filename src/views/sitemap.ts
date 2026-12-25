import type { MetadataRoute } from "next";
import {
  categorySlugs,
  collectionSlugs,
  getCategories,
  getCollections,
  getPolicies,
  getPosts,
  getProducts,
} from "@/data";
import { type RouteName, getDict, locales, routes } from "@/i18n";
import { site } from "@/shared/config/site";
import { alternatesOf, imageUrl } from "@/shared/lib/seo";

type Id = Parameters<typeof alternatesOf>[1];

/** Mọi trang ở mọi ngôn ngữ, mỗi dòng khai báo luôn bản dịch của nó. */
export function sitemapEntries(): MetadataRoute.Sitemap {
  const entry = (route: RouteName, id?: Id, lastModified?: string, images?: string[]) => {
    const languages = alternatesOf(route, id);
    return Object.values(languages).map((url) => ({
      url,
      alternates: { languages: { ...languages, ...(languages.vi && { "x-default": languages.vi }) } },
      ...(lastModified && { lastModified }),
      ...(images && { images }),
    }));
  };
  const latest = (dates: (string | undefined)[]) =>
    dates
      .filter((d) => d !== undefined)
      .sort()
      .at(-1);
  const products = getProducts("vi").filter((p) => site.indexSamples || !p.demo);
  // Bài chỉ có một ngôn ngữ vẫn có mặt; bài có đủ hai bản thì chỉ tính một lần
  const posts = [...new Map(locales.flatMap((l) => getPosts(l)).map((p) => [p.id, p])).values()];
  const topics = getDict("vi").pages.blog.topics;
  const fixed = (Object.keys(routes) as RouteName[]).filter(
    (r) => !routes[r].vi.includes("*") && (site.customOrders || r !== "custom"),
  );
  return [
    ...fixed.flatMap((r) =>
      entry(r, undefined, r === "blog" ? latest(posts.map((p) => p.updated)) : latest(products.map((p) => p.updated))),
    ),
    ...getCategories("vi").flatMap((c) => entry("category", categorySlugs(c.id))),
    ...getCollections("vi").flatMap((c) => entry("collection", collectionSlugs(c.id), undefined, [imageUrl(c.cover)])),
    ...products.flatMap((p) => entry("product", p.slug, p.updated, p.variants.flatMap((v) => v.images).map(imageUrl))),
    ...getPolicies("vi").flatMap((p) => entry("policyPage", p.slugs, p.updated)),
    ...(Object.keys(topics) as (keyof typeof topics)[]).flatMap((id) =>
      entry(
        "topic",
        Object.fromEntries(
          locales.filter((l) => getPosts(l, id).length).map((l) => [l, getDict(l).pages.blog.topics[id].slug]),
        ),
      ),
    ),
    ...posts.flatMap((p) => entry("post", p.slugs, p.updated, [imageUrl(p.cover)])),
  ];
}
