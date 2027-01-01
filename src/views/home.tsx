import Link from "next/link";
import {
  getCategories,
  getCollectionProducts,
  getFaq,
  getFeatured,
  getHeroSlides,
  getMedia,
  getPosts,
  getProducts,
  getReviews,
  getSampleReviews,
  getSeasonal,
} from "@/data";
import { PostCard } from "@/features/blog";
import { ProductCard, RecentlyViewed } from "@/features/catalog";
import { SeasonalCollection } from "@/features/collections";
import { ContactRow } from "@/features/contact";
import { FaqItems } from "@/features/faq";
import { CategoryTiles, GiftFinder, LayerStory, PhotoHero } from "@/features/home";
import { ReviewSlider } from "@/features/reviews";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { site } from "@/shared/config/site";
import { pageMetadata } from "@/shared/lib/seo";
import { absoluteUrl, cn } from "@/shared/lib/utils";
import { JsonLd } from "@/shared/page";
import { Picture, buttonClass } from "@/shared/ui";

export const homeMeta = (locale: Locale) =>
  pageMetadata({ locale, route: "home", description: getDict(locale).pages.home.description });

const more = "flex min-h-11 items-center underline underline-offset-4 hover:text-accent";

export function HomeView({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const { home, story } = t.pages;
  const shop = site.name;
  const products = getProducts(locale);
  const categories = getCategories(locale);
  const seasonal = getSeasonal(locale);
  const samples = getSampleReviews(locale);
  const reviews = samples.length ? samples : getReviews(locale);
  const questions = getFaq(locale).flatMap((g) => g.items.filter((it) => it.home));
  const slides = getHeroSlides(locale);
  // Năm món ghim đầu tiên chưa có ở ảnh đầu trang, món thứ nhất chiếm ô lớn
  const inHero = new Set(slides.map((s) => s.product.slug));
  const featured = getFeatured(locale, 20)
    .filter((p) => !inHero.has(p.slug))
    .slice(0, 5);
  return (
    <>
      <PhotoHero slides={slides} t={t} />

      <section aria-labelledby="noi-bat" className="wrap py-16 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="noi-bat" className="text-title">
            {home.featured}
          </h2>
          <Link href={href(locale, "products")} className={more}>
            {fmt(home.seeAll, { n: products.length })}
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:grid-rows-2 lg:gap-x-6">
          {featured.map((p, i) => (
            <li key={p.slug} className={cn(i === 0 && "col-span-2 lg:row-span-2")}>
              <ProductCard
                product={p}
                t={t}
                large={i === 0}
                morph
                fx="print"
                sizes={i === 0 ? "(min-width: 1024px) 46vw, 92vw" : "(min-width: 1024px) 22vw, 46vw"}
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="nhom-hang">
        <h2 id="nhom-hang" className="sr-only">
          {t.ui.categories}
        </h2>
        <CategoryTiles categories={categories} t={t} />
      </section>

      {seasonal && (
        <SeasonalCollection collection={seasonal} products={getCollectionProducts(locale, seasonal)} t={t} />
      )}

      <LayerStory title={story.title} steps={story.steps} cta={story.cta} />

      {site.customOrders && (
        <section
          aria-labelledby="dat-rieng"
          className="on-red relative overflow-hidden bg-red text-white lg:grid lg:grid-cols-2"
        >
          <div className="relative z-10 wrap flex flex-col justify-center py-14 lg:mr-0 lg:max-w-[42rem] lg:py-28 lg:pr-14">
            <h2 id="dat-rieng" className="text-title">
              {fmt(home.customTitle, { shop })}
            </h2>
            <p className="mt-4 max-w-[46ch] text-lg">{fmt(home.customText, { shop })}</p>
            <Link href={href(locale, "custom")} className={buttonClass("light", "mt-8 self-start")}>
              {home.customCta}
            </Link>
          </div>
          <Picture
            image={getMedia("cuon-nhua-1", home.customAlt)}
            fx="drift"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-[4/3] lg:aspect-auto lg:min-h-[34rem]"
          />
        </section>
      )}

      <GiftFinder products={products} categories={categories.map(({ id, slug, name }) => ({ id, slug, name }))} />

      {reviews.length > 0 && (
        <ReviewSlider
          reviews={reviews}
          title={fmt(home.reviews, { shop })}
          note={samples.length ? home.reviewsSample : undefined}
        />
      )}

      <section aria-labelledby="blog" className="wrap border-t border-line py-16 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="blog" className="text-title">
            {home.blog}
          </h2>
          <Link href={href(locale, "blog")} className={more}>
            {home.blogAll}
          </Link>
        </div>
        <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {getPosts(locale)
            .slice(0, 3)
            .map((p, i) => (
              <li key={p.id} className={cn(i === 2 && "sm:max-lg:hidden")}>
                <PostCard post={p} t={t} heading="h3" />
              </li>
            ))}
        </ul>
        <RecentlyViewed />
      </section>

      <section aria-labelledby="hoi-truoc" className="bg-panel py-16 lg:py-24">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.7fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="hoi-truoc" className="text-title">
              {home.faq}
            </h2>
            <p className="mt-3 max-w-[36ch] text-soft">{fmt(home.faqText, { shop })}</p>
            <ContactRow location="home_faq" className="mt-6" />
          </div>
          <div>
            <FaqItems items={questions} name="hoi-truoc" />
            <Link href={href(locale, "faq")} className={cn(more, "mt-6 inline-flex")}>
              {home.faqAll}
            </Link>
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: shop,
          inLanguage: locale,
          url: absoluteUrl(href(locale, "home")),
        }}
      />
    </>
  );
}
