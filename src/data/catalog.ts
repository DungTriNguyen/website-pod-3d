import { z } from "zod";
import categoriesJson from "@/content/categories.json";
import collectionsJson from "@/content/collections.json";
import faqJson from "@/content/faq.json";
import heroJson from "@/content/hero.json";
import sourcesJson from "@/content/image-sources.json";
import productsJson from "@/content/products.json";
import reviewsJson from "@/content/reviews.json";
import { type Locale, fmt, locales, localize } from "@/domain/l10n";
import type { Collection, FaqGroup, Review } from "@/domain/post";
import type { Category, HeroSlide, Product } from "@/domain/product";
import {
  categorySchema,
  collectionSchema,
  faqSchema,
  heroSchema,
  imageSourceSchema,
  productSchema,
  reviewSchema,
} from "@/domain/schema";
import { getMedia } from "./media";
import { terms } from "./policies";

const raw = {
  products: z.array(productSchema).parse(productsJson),
  categories: z.array(categorySchema).parse(categoriesJson),
  collections: z.array(collectionSchema).parse(collectionsJson),
  faq: z.array(faqSchema).parse(faqJson),
  reviews: z.array(reviewSchema).parse(reviewsJson),
  hero: heroSchema.parse(heroJson),
};

function build(locale: Locale) {
  const nth = (i: number) => (i ? (locale === "vi" ? `, ảnh ${i + 1}` : `, photo ${i + 1}`) : "");
  const products: Product[] = localize(raw.products, locale).map((p) => ({
    ...p,
    variants: p.variants.map((v) => ({
      ...v,
      images: v.images.map((id, i) => getMedia(id, `${p.name}, ${v.label.toLowerCase()}${nth(i)}`)),
    })),
    photos: p.photos.map((id, i) => getMedia(id, `${p.name}${nth(i + 1)}`)),
    videos: p.videos.map((v) => ({ ...v, poster: getMedia(v.poster, `${p.name}: ${v.label}`) })),
    night: p.night ? getMedia(p.night, p.name) : null,
  }));
  const categories: Category[] = localize(raw.categories, locale)
    .map((c) => ({ ...c, cover: getMedia(c.cover), count: products.filter((p) => p.category === c.id).length }))
    // Nhóm chưa có sản phẩm thì không hiện
    .filter((c) => c.count > 0);
  const bySlug = (slug: string, from: string) => {
    const p = products.find((x) => x.slug === slug);
    if (!p) throw new Error(`${from} nhắc tới sản phẩm không có: ${slug}`);
    return p;
  };
  const collections: Collection[] = localize(raw.collections, locale).map(({ coverAlt, ...c }) => {
    c.products.forEach((slug) => bySlug(slug, `Bộ sưu tập ${c.id}`));
    return { ...c, cover: getMedia(c.cover, coverAlt) };
  });
  const reviews: Review[] = localize(raw.reviews, locale)
    .map((r) => {
      const p = bySlug(r.product, `Đánh giá của ${r.author}`);
      return {
        ...r,
        photo: r.photo ? getMedia(r.photo, p.name) : null,
        product: { slug: p.slug, name: p.name, image: p.variants[0].images[0] },
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  const hero: HeroSlide[] = raw.hero.map(({ image, product, focus }) => {
    const p = bySlug(product, `Ảnh đầu trang ${image}`);
    return { image: getMedia(image, p.name), product: p, ...(focus && { focus }) };
  });
  const faq: FaqGroup[] = localize(raw.faq, locale).map((g) => ({
    ...g,
    items: g.items.map((it) => ({ ...it, a: fmt(it.a, terms) })),
  }));
  return { products, categories, collections, reviews, faq, hero };
}

const data = Object.fromEntries(locales.map((l) => [l, build(l)])) as Record<Locale, ReturnType<typeof build>>;

for (const p of data.vi.products)
  if (!data.vi.categories.some((c) => c.id === p.category)) throw new Error(`"${p.slug}" thuộc nhóm lạ: ${p.category}`);
if (new Set(data.vi.products.map((p) => p.slug)).size !== data.vi.products.length)
  throw new Error("Có hai sản phẩm trùng slug");

export const getProducts = (locale: Locale) => data[locale].products;
export const getProduct = (locale: Locale, slug: string) => data[locale].products.find((p) => p.slug === slug);
export const getCategories = (locale: Locale) => data[locale].categories;
export const getFaq = (locale: Locale) => data[locale].faq;
/** Bốn ảnh nền đầu trang chủ, theo thứ tự trong hero.json */
export const getHeroSlides = (locale: Locale) => data[locale].hero;
/** Đánh giá thật của khách, mới nhất trước. Chưa có thì là danh sách rỗng. */
export const getReviews = (locale: Locale) => data[locale].reviews.filter((r) => !r.sample);
/** Lời ví dụ, chỉ dùng khi trên web còn hàng mẫu và chưa có đánh giá thật nào. */
export const getSampleReviews = (locale: Locale) =>
  hasSamples && !getReviews(locale).length ? data[locale].reviews.filter((r) => r.sample) : [];
/** Còn món nào là hàng mẫu (demo: true) không. Còn thì trên đầu web có dải nhắc. */
export const hasSamples = raw.products.some((p) => p.demo);
export const getFeatured = (locale: Locale, limit: number) =>
  data[locale].products
    .filter((p) => p.pin !== null)
    .sort((a, b) => a.pin! - b.pin!)
    .slice(0, limit);

export function getRelated(locale: Locale, product: Product, limit = 4) {
  const score = (p: Product) =>
    Number(p.category === product.category) * 3 + p.occasions.filter((o) => product.occasions.includes(o)).length;
  return data[locale].products
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export const getCollections = (locale: Locale) => data[locale].collections;
export const getCollectionProducts = (locale: Locale, c: Pick<Collection, "products">) =>
  c.products.map((slug) => getProduct(locale, slug)!);
/** Bộ đang tới dịp, tính theo ngày build. Hết dịp thì lấy bộ đầu tiên không theo mùa. */
export function getSeasonal(locale: Locale, today = new Date().toISOString().slice(0, 10)) {
  const all = data[locale].collections;
  return (
    all.find((c) => c.season && c.season.from <= today && today <= c.season.to) ?? all.find((c) => !c.season) ?? null
  );
}

/** Đường dẫn của cùng một nhóm hay bộ sưu tập ở mọi ngôn ngữ, dùng cho hreflang */
export const categorySlugs = (id: string) => raw.categories.find((c) => c.id === id)!.slug;
export const collectionSlugs = (id: string) => raw.collections.find((c) => c.id === id)!.slug;

/** Ảnh của người khác, phải ghi công. Ảnh tự chụp không nằm trong danh sách này. */
export const getImageCredits = () =>
  z
    .array(imageSourceSchema)
    .parse(sourcesJson)
    .filter((s) => s.license !== "Ảnh của Dozu");
