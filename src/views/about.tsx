import Link from "next/link";
import { getMedia, getPolicyById, hasSamples, terms } from "@/data";
import { type Locale, fmt, getDict, href } from "@/i18n";
import { site } from "@/shared/config/site";
import { InfoPage, Steps } from "@/shared/page";
import { Picture, buttonClass } from "@/shared/ui";

const fill = (text: string) => fmt(text, { ...terms, shop: site.name });

export function AboutView({ locale }: { locale: Locale }) {
  const page = getDict(locale).pages.about;
  return (
    <InfoPage locale={locale} route="about" title={page.title} lead={fill(page.lead)}>
      <Picture
        image={getMedia("ban-lam-viec-1", page.photo)}
        fx="drift"
        sizes="(min-width: 1344px) 79rem, 100vw"
        priority
        className="-mx-5 mt-10 aspect-[4/3] md:mx-0 md:aspect-[21/9]"
      />

      <section aria-labelledby="ten" className="mt-16 grid gap-x-16 gap-y-6 lg:mt-24 lg:grid-cols-[1fr_1.3fr]">
        <h2 id="ten" className="text-hero">
          {page.nameTitle}
        </h2>
        <div className="space-y-5 text-lg lg:pt-3">
          {page.name.map((text) => (
            <p key={text} className="max-w-[60ch]">
              {fill(text)}
            </p>
          ))}
        </div>
      </section>

      <section aria-labelledby="vi-sao" className="mt-16 grid gap-x-16 gap-y-6 lg:mt-24 lg:grid-cols-[1fr_1.3fr]">
        <h2 id="vi-sao" className="max-w-[16ch] text-title">
          {fill(page.storyTitle)}
        </h2>
        <div className="space-y-5 text-lg lg:pt-2">
          {page.story.map((text) => (
            <p key={text} className="max-w-[60ch]">
              {fill(text)}
            </p>
          ))}
        </div>
      </section>

      <section aria-labelledby="duong-di" className="mt-20 grid gap-x-16 gap-y-10 lg:mt-32 lg:grid-cols-[1fr_1.3fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="duong-di" className="max-w-[16ch] text-title">
            {page.stepsTitle}
          </h2>
          <Picture
            image={getMedia("may-in-1", page.stepsPhoto)}
            fx="print"
            sizes="(min-width: 1024px) 34vw, 100vw"
            className="mt-8 aspect-[3/2] lg:aspect-[4/5] lg:max-h-[calc(100dvh-16rem)] lg:w-full"
          />
        </div>
        <Steps steps={page.steps.map((s) => s.map(fill))} />
      </section>

      <section aria-labelledby="cach-lam" className="mt-20 lg:mt-32">
        <h2 id="cach-lam" className="text-title">
          {page.waysTitle}
        </h2>
        <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2">
          {[
            { photo: "cuon-nhua-1", title: page.printTitle, text: page.printText },
            { photo: "coc-cay-1", title: page.podTitle, text: page.podText },
          ].map(({ photo, title, text }) => (
            <div key={title}>
              <Picture
                image={getMedia(photo)}
                fx="print"
                sizes="(min-width: 768px) 46vw, 100vw"
                className="aspect-[3/2]"
              />
              <h3 className="mt-5 text-xl font-semibold">{title}</h3>
              <p className="mt-2 max-w-[56ch] text-soft">{fill(text)}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="giu-loi"
        data-theme="light"
        className="mx-[calc(50%-50vw)] mt-20 bg-sky py-16 text-ink lg:mt-32 lg:py-24"
      >
        <div className="wrap">
          <h2 id="giu-loi" className="text-title">
            {fill(page.promiseTitle)}
          </h2>
          <dl className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2">
            {page.promises.map(([title, text]) => (
              <div key={title}>
                <dt className="text-xl font-semibold">{title}</dt>
                <dd className="mt-2 max-w-[52ch]">{fill(text)}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={href(locale, "policyPage", getPolicyById(locale, "doi-tra").slug)}
            className="mt-10 inline-flex min-h-11 items-center underline underline-offset-4 hover:no-underline"
          >
            {getPolicyById(locale, "doi-tra").title}
          </Link>
        </div>
      </section>

      <section aria-labelledby="khong-nhan" className="mt-16 grid gap-x-16 gap-y-6 lg:mt-24 lg:grid-cols-[1fr_1.3fr]">
        <h2 id="khong-nhan" className="max-w-[16ch] text-title">
          {fill(page.noTitle)}
        </h2>
        <div>
          <ul className="border-t border-line">
            {page.no.map((text) => (
              <li key={text} className="border-b border-line py-4 text-lg">
                {text}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-soft">{fill(page.noNote)}</p>
        </div>
      </section>

      {/* Chỉ hiện khi web còn hàng mẫu, thay xong hàng thật thì tự ẩn */}
      {hasSamples && (
        <section aria-labelledby="luc-nay" className="mt-16 grid gap-x-16 gap-y-6 lg:mt-24 lg:grid-cols-[1fr_1.3fr]">
          <h2 id="luc-nay" className="max-w-[16ch] text-title">
            {fill(page.nowTitle)}
          </h2>
          <div className="space-y-5 text-lg lg:pt-2">
            {page.now.map((text) => (
              <p key={text} className="max-w-[60ch]">
                {fill(text)}
              </p>
            ))}
          </div>
        </section>
      )}

      <section className="mt-20 lg:mt-32">
        <h2 className="max-w-[18ch] text-title">{page.ctaTitle}</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={href(locale, "products")} className={buttonClass("primary")}>
            {page.cta}
          </Link>
          <Link href={href(locale, "policy")} className={buttonClass("outline")}>
            {page.ctaPolicy}
          </Link>
        </div>
      </section>
    </InfoPage>
  );
}
