import { notFound } from "next/navigation";
import { collectionSlugs, getCollectionProducts, getCollections } from "@/data";
import { ProductGrid } from "@/features/catalog";
import { CollectionCard } from "@/features/collections";
import { ContactRow } from "@/features/contact";
import { type Locale, getDict, href } from "@/i18n";
import { itemListLd, pageMetadata } from "@/shared/lib/seo";
import { Breadcrumb, InfoPage, JsonLd } from "@/shared/page";
import { Picture } from "@/shared/ui";

export function collectionsMeta(locale: Locale) {
  const { title, description } = getDict(locale).pages.collections;
  return pageMetadata({ locale, route: "collections", title, description, image: "bo-suu-tap" });
}

export function CollectionsView({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const { title, lead } = t.pages.collections;
  return (
    <InfoPage locale={locale} route="collections" title={title} lead={lead}>
      <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {getCollections(locale).map((c) => (
          <li key={c.id}>
            <CollectionCard collection={c} products={getCollectionProducts(locale, c)} t={t} />
          </li>
        ))}
      </ul>
    </InfoPage>
  );
}

export const collectionParams = (locale: Locale) => getCollections(locale).map(({ slug }) => ({ slug }));
const find = (locale: Locale, slug: string) => getCollections(locale).find((c) => c.slug === slug) ?? notFound();

export function collectionMeta(locale: Locale, slug: string) {
  const c = find(locale, slug);
  return pageMetadata({
    locale,
    route: "collection",
    id: collectionSlugs(c.id),
    title: c.name,
    description: `${c.lead} ${c.body[0]}`.slice(0, 155).replace(/\s+\S*$/, ""),
    image: `bo-${c.id}`,
  });
}

export function CollectionView({ locale, slug }: { locale: Locale; slug: string }) {
  const c = find(locale, slug);
  const t = getDict(locale);
  const page = t.pages.collections;
  const products = getCollectionProducts(locale, c);
  const others = getCollections(locale).filter((x) => x.id !== c.id);
  return (
    <div className="wrap pt-4 pb-20 lg:pt-6 lg:pb-28">
      <Breadcrumb
        locale={locale}
        items={[
          { name: page.title, path: href(locale, "collections") },
          { name: c.name, path: href(locale, "collection", c.slug) },
        ]}
      />
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16">
        <Picture
          image={c.cover}
          fx="drift"
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="-mx-5 aspect-[4/3] md:mx-0"
        />
        <div>
          <h1 className="text-title">{c.name}</h1>
          <p className="mt-3 text-lg">{c.lead}</p>
          {c.body.map((text) => (
            <p key={text} className="mt-4 max-w-[60ch] text-soft">
              {text}
            </p>
          ))}
          <ContactRow location="collection" className="mt-8" />
        </div>
      </div>
      <section aria-labelledby="trong-bo" className="mt-16 lg:mt-24">
        <h2 id="trong-bo" className="text-title">
          {page.inside}
        </h2>
        <ProductGrid products={products} t={t} morph className="mt-8 lg:grid-cols-3" />
      </section>
      <section aria-labelledby="bo-khac" className="mt-16 lg:mt-24">
        <h2 id="bo-khac" className="text-title">
          {page.others}
        </h2>
        <ul className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2">
          {others.map((x) => (
            <li key={x.id}>
              <CollectionCard collection={x} products={getCollectionProducts(locale, x)} t={t} heading="h3" />
            </li>
          ))}
        </ul>
      </section>
      <JsonLd
        data={itemListLd(
          c.name,
          products.map((p) => ({ name: p.name, path: href(locale, "product", p.slug) })),
        )}
      />
    </div>
  );
}
