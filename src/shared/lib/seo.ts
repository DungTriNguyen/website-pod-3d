import type { Metadata } from "next";
import { type Locale, type RouteName, fmt, href, locales, localeInfo, routes } from "@/i18n";
import { site } from "@/shared/config/site";
import { absoluteUrl, mediaSrc } from "./utils";

type PageMeta = {
  locale: Locale;
  route: RouteName;
  /** Phần thay đổi của địa chỉ. Khác nhau giữa hai ngôn ngữ thì truyền { vi, en }; thiếu một bên nghĩa là chưa có bản dịch. */
  id?: string | Partial<Record<Locale, string>>;
  title?: string;
  description: string;
  /** Tên file trong public/og/<ngôn ngữ>/, không ghi đuôi */
  image?: string;
  article?: { published: string; modified: string; section: string };
  /** Trang vẫn mở được nhưng không lên Google */
  hidden?: boolean;
};

const idOf = (id: PageMeta["id"], locale: Locale) => (typeof id === "object" ? id[locale] : id);

/** Địa chỉ của trang ở từng ngôn ngữ đang có */
export function alternatesOf(route: RouteName, id?: PageMeta["id"]) {
  const out: Partial<Record<Locale, string>> = {};
  for (const l of locales) {
    const own = idOf(id, l);
    if (!routes[route][l].includes("*") || own) out[l] = absoluteUrl(href(l, route, own));
  }
  return out;
}

/** Tiêu đề, mô tả, canonical, hreflang, Open Graph và Twitter của mọi trang đều đi qua đây. */
export function pageMetadata({
  locale,
  route,
  id,
  title,
  description,
  image = "trang-chu",
  article,
  hidden,
}: PageMeta): Metadata {
  const shop = site.name;
  const text = fmt(description, { shop });
  const full = title ? `${fmt(title, { shop })} | ${shop}` : `${shop}, ${site.tagline[locale].toLowerCase()}`;
  const languages = alternatesOf(route, id);
  const url = languages[locale]!;
  const images = [{ url: absoluteUrl(`/og/${locale}/${image}.jpg`), width: 1200, height: 630, alt: full }];
  const common = { title: full, description: text };
  return {
    ...common,
    ...(hidden && { robots: { index: false, follow: true } }),
    alternates: {
      canonical: url,
      languages: { ...languages, ...(languages.vi && { "x-default": languages.vi }) },
      ...(route === "blog" || route === "post" || route === "topic"
        ? { types: { "application/rss+xml": absoluteUrl(`/feed/${locale}.xml`) } }
        : {}),
    },
    openGraph: {
      ...common,
      siteName: shop,
      url,
      images,
      locale: localeInfo[locale].og,
      alternateLocale: locales.filter((l) => l !== locale && languages[l]).map((l) => localeInfo[l].og),
      ...(article
        ? {
            type: "article" as const,
            publishedTime: article.published,
            modifiedTime: article.modified,
            section: article.section,
            authors: [shop],
          }
        : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", ...common, images },
  };
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: absoluteUrl(it.path),
  })),
});

export const organizationRef = () => ({
  "@type": "Organization",
  "@id": absoluteUrl("/#dozu"),
  name: site.name,
  url: absoluteUrl("/"),
  logo: absoluteUrl("/apple-icon.png"),
});

export const imageUrl = (m: { id: string; widths: number[] }) => absoluteUrl(mediaSrc(m));

export const itemListLd = (name: string, items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: items.length,
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    url: absoluteUrl(it.path),
  })),
});
