import { notFound } from "next/navigation";
import { categorySlugs, getCategories, getProducts } from "@/data";
import type { Product } from "@/domain/product";
import { ProductListing } from "@/features/catalog";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { site } from "@/shared/config/site";
import { itemListLd, pageMetadata } from "@/shared/lib/seo";
import { Breadcrumb, JsonLd } from "@/shared/page";

const refs = (locale: Locale) => getCategories(locale).map(({ id, slug, name }) => ({ id, slug, name }));
const list = (locale: Locale, name: string, products: Product[]) => (
  <JsonLd
    data={itemListLd(
      name,
      products.map((p) => ({ name: p.name, path: href(locale, "product", p.slug) })),
    )}
  />
);

export function productsMeta(locale: Locale) {
  const { title, description } = getDict(locale).pages.products;
  return pageMetadata({ locale, route: "products", title, description, image: "san-pham" });
}

export function ProductsView({ locale }: { locale: Locale }) {
  const { title, heading } = getDict(locale).pages.products;
  const products = getProducts(locale);
  return (
    <div className="wrap pt-4 pb-20 lg:pt-6">
      <Breadcrumb locale={locale} items={[{ name: title, path: href(locale, "products") }]} />
      <h1 className="mt-2 mb-8 text-title">{heading}</h1>
      <ProductListing products={products} categories={refs(locale)} />
      {list(locale, heading, products)}
    </div>
  );
}

export const categoryParams = (locale: Locale) => getCategories(locale).map(({ slug }) => ({ slug }));
const find = (locale: Locale, slug: string) => getCategories(locale).find((c) => c.slug === slug) ?? notFound();

export function categoryMeta(locale: Locale, slug: string) {
  const c = find(locale, slug);
  return pageMetadata({
    locale,
    route: "category",
    id: categorySlugs(c.id),
    title: c.name,
    description: fmt(getDict(locale).pages.category.description, {
      name: c.name,
      shop: site.name,
      blurb: c.blurb.charAt(0).toLowerCase() + c.blurb.slice(1),
    }),
    image: `nhom-${c.id}`,
  });
}

export function CategoryView({ locale, slug }: { locale: Locale; slug: string }) {
  const c = find(locale, slug);
  const products = getProducts(locale).filter((p) => p.category === c.id);
  return (
    <div className="wrap pt-4 pb-20 lg:pt-6">
      <Breadcrumb
        locale={locale}
        items={[
          { name: getDict(locale).nav.products, path: href(locale, "products") },
          { name: c.name, path: href(locale, "category", c.slug) },
        ]}
      />
      <h1 className="mt-2 text-title">{c.name}</h1>
      <p className="mt-2 mb-8 text-soft">{c.blurb}</p>
      <ProductListing products={products} categories={refs(locale)} hideCategory />
      {list(locale, c.name, products)}
    </div>
  );
}
