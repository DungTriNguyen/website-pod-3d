import Link from "next/link";
import { notFound } from "next/navigation";
import { getPolicies, getPolicy, terms } from "@/data";
import { ContactRow } from "@/features/contact";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { dateLabel } from "@/i18n/format";
import { site } from "@/shared/config/site";
import { pageMetadata } from "@/shared/lib/seo";
import { Breadcrumb, InfoPage, Rows } from "@/shared/page";

const fill = (text: string) => fmt(text, { ...terms, shop: site.name });

/** Trang chung: bảng tóm tắt và đường vào từng chính sách */
export function PolicyView({ locale }: { locale: Locale }) {
  const page = getDict(locale).pages.policy;
  return (
    <InfoPage locale={locale} route="policy" title={page.title} lead={page.lead}>
      <h2 className="sr-only">{page.shortTitle}</h2>
      <Rows rows={page.short.map(([k, v]) => [k, fill(v)])} />
      <section aria-labelledby="tung-phan" className="mt-16 lg:mt-24">
        <h2 id="tung-phan" className="text-title">
          {page.listTitle}
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {getPolicies(locale).map((p) => (
            <li
              key={p.id}
              className="group relative bg-panel p-6 transition-colors hover:bg-sky hover:text-ink md:p-8"
              data-fx="print"
            >
              <h3 className="text-2xl font-semibold">
                <Link href={href(locale, "policyPage", p.slug)} className="after:absolute after:inset-0">
                  {p.title}
                </Link>
              </h3>
              <p className="mt-2 max-w-[48ch] text-soft group-hover:text-ink">{p.summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-16 lg:mt-24">
        <h2 className="text-2xl font-semibold">{page.ask}</h2>
        <ContactRow location="policy" className="mt-6" />
      </section>
    </InfoPage>
  );
}

export const policyParams = (locale: Locale) => getPolicies(locale).map(({ slug }) => ({ slug }));

export function policyPageMeta(locale: Locale, slug: string) {
  const p = getPolicy(locale, slug) ?? notFound();
  return pageMetadata({
    locale,
    route: "policyPage",
    id: p.slugs,
    title: p.title,
    description: p.summary,
    image: `chinh-sach-${p.id}`,
  });
}

export function PolicyPageView({ locale, slug }: { locale: Locale; slug: string }) {
  const p = getPolicy(locale, slug) ?? notFound();
  const t = getDict(locale);
  const page = t.pages.policy;
  return (
    <div className="wrap pt-4 pb-20 lg:pt-6 lg:pb-28">
      <Breadcrumb
        locale={locale}
        items={[
          { name: page.title, path: href(locale, "policy") },
          { name: p.title, path: href(locale, "policyPage", p.slug) },
        ]}
      />
      <h1 className="mt-2 text-title">{p.title}</h1>
      <p className="mt-3 max-w-[56ch] text-lg text-soft">{p.summary}</p>
      <p className="mt-3 text-[0.9375rem]">
        <time dateTime={p.updated}>{fmt(page.updated, { date: dateLabel(p.updated, t) })}</time>
      </p>
      <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[17rem_1fr] lg:pt-4">
        <nav aria-label={page.others} className="max-lg:order-last lg:sticky lg:top-28 lg:self-start">
          <p className="font-semibold">{page.others}</p>
          <ul className="mt-2">
            {getPolicies(locale).map((x) => (
              <li key={x.id}>
                <Link
                  href={href(locale, "policyPage", x.slug)}
                  aria-current={x.id === p.id ? "page" : undefined}
                  className="flex min-h-11 items-center border-l-3 border-line py-2 pl-4 leading-snug text-soft transition-colors hover:text-accent aria-[current=page]:border-red aria-[current=page]:text-fg"
                >
                  {x.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          <div className="article" dangerouslySetInnerHTML={{ __html: p.html }} />
          <section className="mt-14 max-w-[44rem] border-t border-line pt-8">
            <h2 className="text-2xl font-semibold">{page.ask}</h2>
            <ContactRow location="policy" className="mt-6" />
          </section>
        </div>
      </div>
    </div>
  );
}
