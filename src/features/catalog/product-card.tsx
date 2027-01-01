import Link from "next/link";
import { fmt } from "@/domain/l10n";
import type { Product } from "@/domain/product";
import type { ClientDict } from "@/i18n";
import { daysLabel, priceLabel } from "@/i18n/format";
import { href } from "@/i18n/routes";
import { cn } from "@/shared/lib/utils";
import { Morph, Picture, Swatch, morphName } from "@/shared/ui";

export function ProductCard({
  product,
  t,
  sizes = "(min-width: 1344px) 20rem, (min-width: 768px) 30vw, 46vw",
  ratio = "4 / 5",
  priority = false,
  large = false,
  morph = false,
  fx,
  heading: Heading = "h3",
}: {
  product: Product;
  t: Pick<ClientDict, "locale" | "ui">;
  sizes?: string;
  ratio?: string;
  priority?: boolean;
  large?: boolean;
  /** Bật ở danh sách mà mỗi món chỉ xuất hiện một lần trên trang */
  morph?: boolean;
  fx?: "print";
  heading?: "h2" | "h3";
}) {
  const [first] = product.variants[0].images;
  const second = product.variants[0].images[1] ?? product.variants[1]?.images[0];
  const n = product.variants.length;
  const frame = large ? "aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-96" : undefined;
  const picture = (
    <div data-fx={fx} className={cn("relative overflow-hidden", large && "lg:grow")}>
      <Picture
        image={first}
        sizes={sizes}
        ratio={large ? undefined : ratio}
        priority={priority}
        className={frame}
        imgClassName="transition-[scale] duration-700 ease-out-soft group-hover:scale-[1.03]"
      />
      {/* Đang xem nền tối thì đèn hiện ảnh lúc bật sáng */}
      {product.night && <Picture image={product.night} sizes={sizes} className="!absolute inset-0 hidden dark:block" />}
      {first.credit && (
        <span className="absolute top-2 left-2 rounded-full bg-white px-2.5 py-0.5 text-sm text-ink">
          {t.ui.illustrative}
        </span>
      )}
      {second && (
        <Picture
          image={second}
          alt=""
          sizes={sizes}
          className={cn(
            "!absolute inset-0 hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 [@media(hover:hover)]:block",
            product.night && "dark:hidden",
          )}
        />
      )}
    </div>
  );
  return (
    <article className="group relative flex h-full flex-col">
      <Morph name={morph ? morphName(product.slug) : null}>{picture}</Morph>
      <div className="mt-3 flex items-start justify-between gap-3">
        <Heading className={cn("leading-snug font-semibold", large && "lg:text-2xl")}>
          <Link
            href={href(t.locale, "product", product.slug)}
            className="group-hover:text-accent after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </Heading>
        {n > 1 &&
          (product.pickBy === "mau" ? (
            <span className="mt-0.5 hidden shrink-0 -space-x-1 sm:flex">
              <span className="sr-only">{fmt(t.ui.nColors, { n })}</span>
              {product.variants.slice(0, 4).map((v) => (
                <Swatch key={v.key} color={v.color} className="size-4.5" />
              ))}
            </span>
          ) : (
            <span className="hidden shrink-0 text-[0.9375rem] text-soft sm:block">{fmt(t.ui.nModels, { n })}</span>
          ))}
      </div>
      <p className="mt-1">{priceLabel(product, t)}</p>
      <p className="text-[0.9375rem] text-soft">{fmt(t.ui.madeIn, { days: daysLabel(product, t) })}</p>
    </article>
  );
}
