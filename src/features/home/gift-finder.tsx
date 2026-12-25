"use client";

import Link from "next/link";
import { type ChangeEvent, useState } from "react";
import {
  type CategoryRef,
  type PriceBand,
  applyFilters,
  emptyFilters,
  priceBands,
  writeFilters,
} from "@/domain/catalog";
import { fmt } from "@/domain/l10n";
import { type OccasionKey, type Product, occasions } from "@/domain/product";
import { ProductGrid } from "@/features/catalog";
import { useI18n } from "@/i18n/client";
import { track } from "@/shared/lib/track";
import { buttonClass } from "@/shared/ui";

const select =
  "max-w-full cursor-pointer appearance-none border-b-3 border-red bg-transparent pb-0.5 font-semibold hover:text-accent [field-sizing:content]";
// Bảng chọn bật ra dùng màu của hệ điều hành, nên phải đặt lại chữ cho đọc được trên nền tối
const option = "bg-bg text-base text-fg";

/** Bộ lọc viết thành một câu. Đổi lựa chọn là hàng bên dưới đổi theo. */
export function GiftFinder({ products, categories }: { products: Product[]; categories: CategoryRef[] }) {
  const t = useI18n();
  const { ui, labels } = t;
  const [occasion, setOccasion] = useState<OccasionKey | "">("goc-lam-viec");
  const [band, setBand] = useState<PriceBand | "">("");
  const filters = emptyFilters();
  if (occasion) filters.groups.dip = [occasion];
  if (band) filters.groups.gia = [band];
  const found = applyFilters(products, filters, categories, labels);
  const pick = (set: (v: string) => void) => (e: ChangeEvent<HTMLSelectElement>) => {
    set(e.target.value);
    track("gift_finder", { value: e.target.value });
  };
  return (
    <section aria-labelledby="tim-qua" className="bg-panel py-16 lg:py-24">
      <div className="wrap">
        <h2 id="tim-qua" className="sr-only">
          {ui.giftTitle}
        </h2>
        <p className="max-w-[26ch] text-[clamp(1.625rem,1.1rem+2.2vw,3rem)] leading-[1.45] tracking-[-0.02em]">
          {ui.giftA}{" "}
          <span className="whitespace-nowrap">
            <select
              aria-label={labels.filters.dip}
              value={occasion}
              onChange={pick((v) => setOccasion(v as OccasionKey))}
              className={select}
            >
              {occasions.map((k) => (
                <option key={k} value={k} className={option}>
                  {labels.occasions[k]}
                </option>
              ))}
              <option value="" className={option}>
                {ui.giftAny}
              </option>
            </select>
            ,
          </span>{" "}
          {ui.giftB}{" "}
          <select
            aria-label={labels.filters.gia}
            value={band}
            onChange={pick((v) => setBand(v as PriceBand))}
            className={select}
          >
            <option value="" className={option}>
              {ui.giftAnyPrice}
            </option>
            {(Object.keys(priceBands) as PriceBand[]).map((k) => (
              <option key={k} value={k} className={option}>
                {labels.priceBands[k]}
              </option>
            ))}
          </select>
        </p>
        {found.length > 0 ? (
          <ProductGrid products={found.slice(0, 4)} t={t} className="mt-10" />
        ) : (
          <p className="mt-10 text-lg">{ui.giftNone}</p>
        )}
        <Link
          href={`${t.to("products")}?${writeFilters(found.length ? filters : emptyFilters())}`}
          className={buttonClass("outline", "mt-10")}
        >
          <span aria-live="polite">{found.length ? fmt(ui.seeItems, { n: found.length }) : ui.seeAll}</span>
        </Link>
      </div>
    </section>
  );
}
