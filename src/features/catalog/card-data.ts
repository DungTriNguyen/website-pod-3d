import type { Locale } from "@/domain/l10n";
import { type Media, type Product } from "@/domain/product";
import { priceLabel } from "@/i18n/format";
import type { ClientDict } from "@/i18n";

/** Dữ liệu gọn của một món, nằm trong file tĩnh /du-lieu/mon.<ngôn ngữ>.json để máy khách tải khi cần. */
export type CardData = { slug: string; name: string; price: string; image: Omit<Media, "alt"> };

export const toCardData = (p: Product, t: Pick<ClientDict, "locale" | "ui">): CardData => {
  const { id, width, height, widths, blur } = p.variants[0].images[0];
  return { slug: p.slug, name: p.name, price: priceLabel(p, t), image: { id, width, height, widths, blur } };
};
export const cardDataUrl = (locale: Locale) => `/du-lieu/mon.${locale}.json`;
