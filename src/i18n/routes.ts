import type { Locale } from "@/domain/l10n";

/** Địa chỉ từng trang ở mỗi ngôn ngữ. Tiếng Việt nằm ở gốc, tiếng Anh nằm sau /en. Dấu * là phần thay đổi. */
export const routes = {
  home: { vi: "/", en: "/en" },
  products: { vi: "/san-pham", en: "/en/products" },
  product: { vi: "/san-pham/*", en: "/en/products/*" },
  category: { vi: "/nhom/*", en: "/en/category/*" },
  collections: { vi: "/bo-suu-tap", en: "/en/collections" },
  collection: { vi: "/bo-suu-tap/*", en: "/en/collections/*" },
  custom: { vi: "/dat-lam-rieng", en: "/en/custom-order" },
  blog: { vi: "/blog", en: "/en/blog" },
  topic: { vi: "/blog/chu-de/*", en: "/en/blog/topic/*" },
  post: { vi: "/blog/*", en: "/en/blog/*" },
  faq: { vi: "/hoi-dap", en: "/en/faq" },
  about: { vi: "/ve-dozu", en: "/en/about" },
  contact: { vi: "/lien-he", en: "/en/contact" },
  policy: { vi: "/chinh-sach", en: "/en/policies" },
  policyPage: { vi: "/chinh-sach/*", en: "/en/policies/*" },
  credits: { vi: "/nguon-anh", en: "/en/image-credits" },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteName = keyof typeof routes;
/** Trang có địa chỉ cố định, đặt được vào menu */
export type StaticRoute = {
  [K in RouteName]: (typeof routes)[K]["vi"] extends `${string}*` ? never : K;
}[RouteName];

export const href = (locale: Locale, route: RouteName, id = "") => routes[route][locale].replace("*", id);
