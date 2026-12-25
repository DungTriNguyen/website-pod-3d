import { notFound } from "next/navigation";
import { getMorePosts, getPost, getPosts, getProduct } from "@/data";
import type { TopicId } from "@/domain/post";
import { CopyLink, PostCard, Toc, TopicNav } from "@/features/blog";
import { ProductGrid } from "@/features/catalog";
import { ContactRow } from "@/features/contact";
import { type Locale, fmt, getDict, href, locales } from "@/i18n";
import { dateLabel } from "@/i18n/format";
import { site } from "@/shared/config/site";
import { imageUrl, itemListLd, organizationRef, pageMetadata } from "@/shared/lib/seo";
import { absoluteUrl } from "@/shared/lib/utils";
import { Breadcrumb, JsonLd } from "@/shared/page";
import { Picture } from "@/shared/ui";

const topicsOf = (locale: Locale) =>
  (Object.keys(getDict(locale).pages.blog.topics) as TopicId[]).filter((id) => getPosts(locale, id).length > 0);

export function blogMeta(locale: Locale) {
  const { metaTitle, description } = getDict(locale).pages.blog;
  return pageMetadata({ locale, route: "blog", title: metaTitle, description, image: "blog" });
}

export const topicParams = (locale: Locale) =>
  topicsOf(locale).map((id) => ({ slug: getDict(locale).pages.blog.topics[id].slug }));
const findTopic = (locale: Locale, slug: string) =>
  topicsOf(locale).find((id) => getDict(locale).pages.blog.topics[id].slug === slug) ?? notFound();

export function topicMeta(locale: Locale, slug: string) {
  const id = findTopic(locale, slug);
  const { name, description } = getDict(locale).pages.blog.topics[id];
  return pageMetadata({
    locale,
    route: "topic",
    id: Object.fromEntries(
      locales.filter((l) => topicsOf(l).includes(id)).map((l) => [l, getDict(l).pages.blog.topics[id].slug]),
    ),
    title: `${name}, blog`,
    description,
    image: `chu-de-${id}`,
  });
}

/** Trang blog, hoặc trang một chủ đề nếu có topic. */
export function BlogView({ locale, topic: slug }: { locale: Locale; topic?: string }) {
  const t = getDict(locale);
  const { blog } = t.pages;
  const topic = slug ? findTopic(locale, slug) : undefined;
  const posts = getPosts(locale, topic);
  const [first, ...rest] = posts;
  const title = topic ? blog.topics[topic].name : blog.title;
  const path = topic ? href(locale, "topic", blog.topics[topic].slug) : href(locale, "blog");
  return (
    <div className="wrap pt-4 pb-20 lg:pt-6 lg:pb-28">
      <Breadcrumb
        locale={locale}
        items={[...(topic ? [{ name: blog.title, path: href(locale, "blog") }] : []), { name: title, path }]}
      />
      <h1 className="mt-2 text-title">{title}</h1>
      <p className="mt-3 max-w-[56ch] text-lg text-soft">{topic ? blog.topics[topic].description : blog.lead}</p>
      <TopicNav topics={topicsOf(locale)} current={topic} t={t} />
      <div className="mt-10">
        <PostCard post={first} t={t} lead />
      </div>
      {rest.length > 0 && (
        <ul className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.id}>
              <PostCard post={p} t={t} />
            </li>
          ))}
        </ul>
      )}
      <JsonLd
        data={itemListLd(
          title,
          posts.map((p) => ({ name: p.title, path: href(locale, "post", p.slug) })),
        )}
      />
    </div>
  );
}

export const postParams = (locale: Locale) => getPosts(locale).map(({ slug }) => ({ slug }));

export function postMeta(locale: Locale, slug: string) {
  const p = getPost(locale, slug) ?? notFound();
  return pageMetadata({
    locale,
    route: "post",
    id: p.slugs,
    title: p.title,
    description: p.summary,
    image: `bai-${p.id}`,
    article: {
      published: p.date,
      modified: p.updated,
      section: getDict(locale).pages.blog.topics[p.topic].name,
    },
  });
}

export function PostView({ locale, slug }: { locale: Locale; slug: string }) {
  const p = getPost(locale, slug) ?? notFound();
  const t = getDict(locale);
  const { blog } = t.pages;
  const topic = blog.topics[p.topic];
  const url = absoluteUrl(href(locale, "post", p.slug));
  const products = p.products.map((s) => getProduct(locale, s)!);
  return (
    <div className="wrap pt-4 pb-20 lg:pt-6 lg:pb-28">
      <article className="reading">
        <span aria-hidden className="read-line" />
        <header className="max-w-4xl">
          <Breadcrumb
            locale={locale}
            items={[
              { name: blog.title, path: href(locale, "blog") },
              { name: topic.name, path: href(locale, "topic", topic.slug) },
              { name: p.title, path: href(locale, "post", p.slug) },
            ]}
          />
          <h1 className="mt-4 text-title lg:text-[3.25rem]">{p.title}</h1>
          <p className="mt-4 max-w-[60ch] text-lg text-soft">{p.summary}</p>
          <p className="mt-4 text-[0.9375rem]">
            <time dateTime={p.date}>{fmt(blog.posted, { date: dateLabel(p.date, t) })}</time>
            {p.updated !== p.date && (
              <>
                , <time dateTime={p.updated}>{fmt(blog.updated, { date: dateLabel(p.updated, t) })}</time>
              </>
            )}
            , {fmt(blog.minutes, { n: p.minutes })}
          </p>
        </header>
        <Picture
          image={p.cover}
          fx="drift"
          priority
          sizes="(min-width: 1344px) 79rem, 100vw"
          className="-mx-5 mt-8 aspect-[4/3] md:mx-0 md:aspect-[21/9]"
        />
        <div className="mt-10 grid gap-x-16 gap-y-8 lg:grid-cols-[17rem_1fr] lg:pt-4">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Toc headings={p.headings} title={blog.toc} />
          </div>
          <div className="min-w-0">
            <div className="article" dangerouslySetInnerHTML={{ __html: p.html }} />
            <div className="mt-12 flex max-w-[44rem] flex-wrap items-start justify-between gap-6 border-t border-line pt-8">
              <ContactRow location="post" />
              <CopyLink />
            </div>
          </div>
        </div>
      </article>
      {products.length > 0 && (
        <section aria-labelledby="mon-trong-bai" className="mt-16 lg:mt-24">
          <h2 id="mon-trong-bai" className="text-title">
            {blog.products}
          </h2>
          <ProductGrid products={products.slice(0, 4)} t={t} morph className="mt-8" />
        </section>
      )}
      <section aria-labelledby="doc-tiep" className="mt-16 lg:mt-24">
        <h2 id="doc-tiep" className="text-title">
          {blog.more}
        </h2>
        <ul className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {getMorePosts(locale, p).map((x) => (
            <li key={x.id}>
              <PostCard post={x} t={t} heading="h3" />
            </li>
          ))}
        </ul>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description: p.summary,
          image: [absoluteUrl(`/og/${locale}/bai-${p.id}.jpg`), imageUrl(p.cover)],
          datePublished: p.date,
          dateModified: p.updated,
          inLanguage: locale,
          articleSection: topic.name,
          author: organizationRef(),
          publisher: organizationRef(),
          mainEntityOfPage: url,
          isPartOf: { "@type": "Blog", name: `${blog.title} ${site.name}`, url: absoluteUrl(href(locale, "blog")) },
        }}
      />
    </div>
  );
}
