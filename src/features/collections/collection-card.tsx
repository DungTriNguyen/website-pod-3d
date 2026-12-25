import Link from "next/link";
import type { Collection } from "@/domain/post";
import { type Product, minPrice } from "@/domain/product";
import { type Dict, fmt, href } from "@/i18n";
import { money } from "@/i18n/format";
import { Picture } from "@/shared/ui";

export function CollectionCard({
  collection: c,
  products,
  t,
  heading: Heading = "h2",
}: {
  collection: Collection;
  products: Product[];
  t: Dict;
  heading?: "h2" | "h3";
}) {
  return (
    <article className="group relative">
      <Picture
        image={c.cover}
        fx="print"
        sizes="(min-width: 1024px) 30vw, 100vw"
        ratio="4 / 3"
        imgClassName="transition-[scale] duration-700 ease-out-soft group-hover:scale-[1.03]"
      />
      <Heading className="mt-4 text-2xl font-semibold">
        <Link
          href={href(t.locale, "collection", c.slug)}
          className="group-hover:text-accent after:absolute after:inset-0"
        >
          {c.name}
        </Link>
      </Heading>
      <p className="mt-1 text-soft">{c.lead}</p>
      <p className="mt-2">
        {fmt(t.pages.collections.count, { n: products.length, price: money(Math.min(...products.map(minPrice)), t) })}
      </p>
    </article>
  );
}
