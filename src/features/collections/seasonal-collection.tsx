import Link from "next/link";
import type { Collection } from "@/domain/post";
import type { Product } from "@/domain/product";
import { type Dict, href } from "@/i18n";
import { priceLabel } from "@/i18n/format";
import { Picture, buttonClass } from "@/shared/ui";

/** Bộ đang tới dịp ở trang chủ: ảnh lớn một bên, danh sách món và giá một bên. */
export function SeasonalCollection({
  collection: c,
  products,
  t,
}: {
  collection: Collection;
  products: Product[];
  t: Dict;
}) {
  return (
    <section aria-labelledby="bo-suu-tap" className="wrap py-16 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <Picture
          image={c.cover}
          fx="drift"
          sizes="(min-width: 1024px) 46vw, 100vw"
          className="aspect-square sm:aspect-[4/3] lg:aspect-[4/5]"
        />
        <div>
          <h2 id="bo-suu-tap" className="text-title">
            {c.name}
          </h2>
          <p className="mt-3 max-w-[46ch] text-lg text-soft">{c.lead}</p>
          <ul className="mt-8 border-t border-line">
            {products.slice(0, 5).map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link
                  href={href(t.locale, "product", p.slug)}
                  className="group flex items-center gap-4 py-3 hover:text-accent"
                >
                  <Picture
                    image={p.variants[0].images[0]}
                    alt=""
                    sizes="4rem"
                    ratio="1 / 1"
                    className="w-16 shrink-0 rounded-full"
                  />
                  <span className="grow font-semibold">{p.name}</span>
                  <span className="shrink-0">{priceLabel(p, t)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={href(t.locale, "collection", c.slug)} className={buttonClass("primary", "mt-8")}>
            {t.pages.home.collection}
          </Link>
        </div>
      </div>
    </section>
  );
}
