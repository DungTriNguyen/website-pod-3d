import Link from "next/link";
import { notFound } from "next/navigation";
import { getFaq, getFeatured, getImageCredits, getMedia, getProducts } from "@/data";
import { ProductGrid } from "@/features/catalog";
import { ContactRow } from "@/features/contact";
import { RequestForm } from "@/features/custom-order";
import { FaqList } from "@/features/faq";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { site } from "@/shared/config/site";
import { pageMetadata } from "@/shared/lib/seo";
import { InfoPage, JsonLd, Rows, Steps } from "@/shared/page";
import { Picture, buttonClass } from "@/shared/ui";

type Props = { locale: Locale };
type InfoRoute = "faq" | "about" | "contact" | "policy" | "credits" | "custom";
const images: Record<InfoRoute, string> = {
  faq: "hoi-dap",
  about: "ve-dozu",
  contact: "lien-he",
  policy: "chinh-sach",
  credits: "trang-chu",
  custom: "dat-lam-rieng",
};
const shop = site.name;

export function infoMeta(locale: Locale, route: InfoRoute) {
  const { title, description } = getDict(locale).pages[route];
  return pageMetadata({ locale, route, title, description, image: images[route] });
}

export function FaqView({ locale }: Props) {
  const page = getDict(locale).pages.faq;
  const groups = getFaq(locale);
  return (
    <InfoPage locale={locale} route="faq" title={page.title} lead={fmt(page.lead, { shop })}>
      <FaqList groups={groups} />
      <section className="mt-16 bg-panel p-6 md:p-10 lg:mt-24">
        <h2 className="text-2xl font-semibold">{page.ask}</h2>
        <ContactRow location="faq" className="mt-6" />
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: locale,
          mainEntity: groups.flatMap((g) =>
            g.items.map((it) => ({
              "@type": "Question",
              name: it.q,
              acceptedAnswer: { "@type": "Answer", text: it.a },
            })),
          ),
        }}
      />
    </InfoPage>
  );
}

export function ContactView({ locale }: Props) {
  const page = getDict(locale).pages.contact;
  return (
    <InfoPage locale={locale} route="contact" title={page.title} lead={fmt(page.lead, { shop })}>
      <ContactRow location="contact" className="mt-8" />
      <Rows rows={page.rows} />
    </InfoPage>
  );
}

const licenses: Record<string, string> = {
  "Unsplash License": "https://unsplash.com/license",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};
const link = "underline underline-offset-4 hover:text-accent";

export function CreditsView({ locale }: Props) {
  const page = getDict(locale).pages.credits;
  const products = getProducts(locale);
  const usedBy = (id: string) =>
    products.find((p) => [...p.variants.flatMap((v) => v.images), ...p.photos].some((m) => m.id === id))?.name;
  return (
    <InfoPage locale={locale} route="credits" title={page.title} lead={page.lead}>
      <ul className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {getImageCredits().map((s) => {
          const name = usedBy(s.id);
          return (
            <li key={s.id} className="flex gap-4 border-b border-line py-4">
              <Picture image={getMedia(s.id)} sizes="5rem" ratio="1 / 1" className="w-16 shrink-0 self-start" />
              <p className="min-w-0 text-[0.9375rem]">
                <a href={s.page} target="_blank" rel="noopener noreferrer" className={link}>
                  {s.author}
                </a>
                {s.work && <span className="block">{fmt(page.work, { work: s.work })}</span>}
                <span className="block text-soft">
                  <a href={licenses[s.license]} target="_blank" rel="noopener noreferrer" className={link}>
                    {s.license}
                  </a>
                  {name && `, ${fmt(page.usedFor, { name })}`}
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </InfoPage>
  );
}

export function CustomView({ locale }: Props) {
  if (!site.customOrders) notFound();
  const page = getDict(locale).pages.custom;
  return (
    <InfoPage locale={locale} route="custom" title={page.title} lead={page.lead}>
      <div className="mt-10">
        <RequestForm />
      </div>
      <div className="mt-20 grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <section aria-labelledby="cac-buoc">
          <h2 id="cac-buoc" className="text-title">
            {page.stepsTitle}
          </h2>
          <div className="mt-8">
            <Steps steps={page.steps.map((s) => s.map((x) => fmt(x, { shop })))} />
          </div>
        </section>
        <section>
          <h2 className="text-title">{page.beforeTitle}</h2>
          <ul className="mt-8 space-y-4">
            {page.before.map((text) => (
              <li key={text}>{fmt(text, { shop })}</li>
            ))}
          </ul>
        </section>
      </div>
    </InfoPage>
  );
}

export function NotFoundView({ locale }: Props) {
  const t = getDict(locale);
  const page = t.pages.notFound;
  return (
    <div className="wrap py-16 lg:py-24">
      <h1 className="text-title">{page.title}</h1>
      <p className="mt-3 max-w-[50ch] text-soft">{page.text}</p>
      <Link href={href(locale, "products")} className={buttonClass("primary", "mt-8")}>
        {page.cta}
      </Link>
      <ProductGrid products={getFeatured(locale, 4)} t={t} className="mt-16" />
    </div>
  );
}
