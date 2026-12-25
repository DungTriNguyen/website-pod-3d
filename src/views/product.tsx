import { notFound } from "next/navigation";
import { getCategories, getPolicyById, getPosts, getProduct, getProducts, getRelated, getReviews, terms } from "@/data";
import type { Review } from "@/domain/post";
import { type Product, maxPrice, minPrice } from "@/domain/product";
import { PostCard } from "@/features/blog";
import { ProductGrid, RecentlyViewed } from "@/features/catalog";
import { ProductView as Detail } from "@/features/product";
import { ReviewSlider } from "@/features/reviews";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { daysLabel, priceLabel } from "@/i18n/format";
import { site } from "@/shared/config/site";
import { imageUrl, organizationRef, pageMetadata } from "@/shared/lib/seo";
import { absoluteUrl } from "@/shared/lib/utils";
import { Breadcrumb, JsonLd } from "@/shared/page";

export const productParams = (locale: Locale) => getProducts(locale).map(({ slug }) => ({ slug }));

export function productMeta(locale: Locale, slug: string) {
  const p = getProduct(locale, slug) ?? notFound();
  const t = getDict(locale);
  const price = priceLabel(p, t);
  return pageMetadata({
    locale,
    route: "product",
    id: p.slug,
    title: p.name,
    description: fmt(t.pages.product.description, {
      summary: p.summary,
      // Đứng giữa câu tiếng Việt nên "Từ 49.000đ" thành "từ 49.000đ"
      price: locale === "vi" ? price.toLowerCase() : price,
      days: daysLabel(p, t),
    }),
    image: `mon-${p.slug}`,
    hidden: p.demo && !site.indexSamples,
  });
}

export function ProductView({ locale, slug }: { locale: Locale; slug: string }) {
  const p = getProduct(locale, slug) ?? notFound();
  const t = getDict(locale);
  const page = t.pages.product;
  const returns = getPolicyById(locale, "doi-tra");
  const category = getCategories(locale).find((c) => c.id === p.category)!;
  const reviews = getReviews(locale).filter((r) => r.product.slug === p.slug);
  const posts = getPosts(locale)
    .filter((x) => x.products.includes(p.slug))
    .slice(0, 3);
  return (
    <>
      <div className="wrap pt-2 lg:pt-6">
        <Breadcrumb
          locale={locale}
          items={[
            { name: t.nav.products, path: href(locale, "products") },
            { name: category.name, path: href(locale, "category", category.slug) },
            { name: p.name, path: href(locale, "product", p.slug) },
          ]}
        />
        <div className="mt-2">
          <Detail
            product={p}
            returns={{
              text: fmt(page.returns, terms),
              label: returns.title,
              href: href(locale, "policyPage", returns.slug),
            }}
          >
            <p className="mt-6 text-[0.9375rem] text-soft">{p.technique === "in-3d" ? page.printNote : page.podNote}</p>
          </Detail>
        </div>
      </div>
      {reviews.length > 0 && <ReviewSlider reviews={reviews} title={fmt(page.reviews, { name: p.name })} />}
      <div className="wrap pb-16 lg:pb-24">
        <section aria-labelledby="xem-them" className="mt-16 lg:mt-24">
          <h2 id="xem-them" className="text-title">
            {page.related}
          </h2>
          <ProductGrid products={getRelated(locale, p)} t={t} morph className="mt-8" />
        </section>
        {posts.length > 0 && (
          <section aria-labelledby="doc-them" className="mt-16 lg:mt-24">
            <h2 id="doc-them" className="text-title">
              {page.posts}
            </h2>
            <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((x) => (
                <li key={x.id}>
                  <PostCard post={x} t={t} heading="h3" />
                </li>
              ))}
            </ul>
          </section>
        )}
        <RecentlyViewed current={p.slug} />
      </div>
      <JsonLd data={productLd(p, category.name, reviews, locale)} />
      {p.videos.map((v) => (
        <JsonLd
          key={v.poster.id}
          data={{
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: `${p.name}: ${v.label}`,
            description: p.summary,
            thumbnailUrl: imageUrl(v.poster),
            uploadDate: v.date,
            duration: `PT${v.seconds}S`,
            ...(v.src
              ? { contentUrl: absoluteUrl(v.src) }
              : { embedUrl: `https://www.youtube-nocookie.com/embed/${v.youtube}` }),
          }}
        />
      ))}
    </>
  );
}

/** Điểm đánh giá chỉ có khi có đánh giá thật của khách. */
const productLd = (p: Product, category: string, reviews: Review[], locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  sku: p.sku,
  description: p.summary,
  category,
  brand: { "@type": "Brand", name: site.name },
  image: [...p.variants.flatMap((v) => v.images), ...p.photos].map(imageUrl),
  url: absoluteUrl(href(locale, "product", p.slug)),
  offers: {
    "@type": "AggregateOffer",
    priceCurrency: "VND",
    lowPrice: minPrice(p),
    highPrice: maxPrice(p),
    offerCount: p.sizes.length,
    seller: organizationRef(),
  },
  ...(reviews.length > 0 && {
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: Math.round((reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length) * 10) / 10,
      reviewCount: reviews.length,
    },
    review: reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      datePublished: r.date,
      reviewBody: r.text,
      reviewRating: { "@type": "Rating", ratingValue: r.stars },
    })),
  }),
});
