import type { Searchable } from "@/domain/catalog";
import type { Locale } from "@/domain/l10n";
import type { PostSummary } from "@/domain/post";
import type { Product } from "@/domain/product";
import { type CardData, toCardData } from "@/features/catalog";
import type { ClientDict } from "@/i18n";

export type SearchItem = CardData & Searchable;
export type SearchPost = Pick<PostSummary, "slug" | "title" | "summary">;
export type SearchData = { items: SearchItem[]; posts: SearchPost[] };

/** Dữ liệu cho ô tìm, dựng sẵn thành file tĩnh /du-lieu/tim.<ngôn ngữ>.json. Chỉ tải khi khách mở ô tìm. */
export const toSearchData = (
  products: Product[],
  posts: PostSummary[],
  t: Pick<ClientDict, "locale" | "ui">,
): SearchData => ({
  items: products.map((p) => ({
    ...toCardData(p, t),
    sku: p.sku,
    kind: p.kind,
    category: p.category,
    keywords: p.keywords,
    summary: p.summary,
    occasions: p.occasions,
    technique: p.technique,
    pin: p.pin,
    variants: p.variants.map(({ label, color }) => ({ label, color })),
  })),
  posts: posts.map(({ slug, title, summary }) => ({ slug, title, summary })),
});

const cache = new Map<Locale, Promise<SearchData>>();
export function loadSearchData(locale: Locale) {
  const ready = cache.get(locale);
  if (ready) return ready;
  const data = fetch(`/du-lieu/tim.${locale}.json`).then((r) => {
    if (!r.ok) throw new Error(`tim.${locale}.json: ${r.status}`);
    return r.json() as Promise<SearchData>;
  });
  cache.set(locale, data);
  // Lỗi mạng thì lần mở sau tải lại
  data.catch(() => cache.delete(locale));
  return data;
}
