"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { fmt } from "@/domain/l10n";
import { totalPrice } from "@/domain/message";
import { type Product, galleryOf } from "@/domain/product";
import { ChannelButton, ContactRow } from "@/features/contact";
import { useI18n } from "@/i18n/client";
import { cmLabel, daysLabel, money, sizeName } from "@/i18n/format";
import { orderMessage } from "@/i18n/message";
import { href } from "@/i18n/routes";
import { channels, site } from "@/shared/config/site";
import { cn } from "@/shared/lib/utils";
import { Picture, Swatch, buttonClass, morphName } from "@/shared/ui";
import { Gallery } from "./gallery";
import { SizeCompare } from "./size-compare";
import { useChoice } from "./use-choice";

const option =
  "relative flex min-h-12 items-center gap-2.5 border border-edge text-left transition-colors hover:border-fg aria-pressed:border-fg aria-pressed:outline aria-pressed:outline-1 aria-pressed:outline-fg";

export function ProductView({
  product,
  returns,
  children,
}: {
  product: Product;
  /** Một câu về đổi trả đặt ngay dưới nút mua, kèm link đọc kỹ */
  returns: { text: string; label: string; href: string };
  children?: ReactNode;
}) {
  const t = useI18n();
  const { ui, labels } = t;
  const { variant, size, choose } = useChoice(product);
  const [name, setName] = useState("");
  const total = totalPrice({ product, size, name });
  const byColor = product.pickBy === "mau";
  const message = () => orderMessage({ product, variant, size, name }, window.location.href, site.name, t);
  const facts: [string, string][] = [
    [ui.dimensions, cmLabel(size, t)],
    ...(size.grams ? [[ui.weight, `${size.grams} g`] as [string, string]] : []),
    [ui.method, labels.techniques[product.technique]],
    ...product.specs,
    [ui.inBox, product.inBox],
    [ui.care, product.care],
  ];

  return (
    <>
      <div className="lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-14 xl:gap-20">
        <Gallery
          key={variant.key}
          items={galleryOf(product, variant)}
          name={product.name}
          morph={morphName(product.slug)}
        />

        <div className="mt-6 lg:mt-0">
          <div className="lg:sticky lg:top-28">
            <h1 className="text-title">{product.name}</h1>
            <p aria-live="polite" className="mt-3 text-2xl font-semibold">
              {money(total, t)}
            </p>
            <p className="mt-4 text-soft">{product.summary}</p>
            {galleryOf(product, variant).some((m) => (m.kind === "image" ? m : m.poster).credit) && (
              <p className="mt-3 text-[0.9375rem] text-soft">
                {ui.illustrativeNote}{" "}
                <Link href={href(t.locale, "credits")} className="text-fg underline underline-offset-4">
                  {ui.illustrativeLink}
                </Link>
              </p>
            )}

            {product.variants.length > 1 && (
              <fieldset className="mt-8">
                <legend className="mb-3 font-semibold">
                  {product.variantLabel}: <span className="font-normal">{variant.label}</span>
                </legend>
                <div
                  className={
                    byColor
                      ? "flex flex-wrap gap-2"
                      : "grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-6"
                  }
                >
                  {product.variants.map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      aria-pressed={v.key === variant.key}
                      aria-label={v.label}
                      onClick={() => choose("mau", v.key)}
                      className={cn(option, byColor && "px-4")}
                    >
                      {byColor ? (
                        <>
                          <Swatch color={v.color} />
                          {v.label}
                        </>
                      ) : (
                        <Picture image={v.images[0]} alt="" sizes="6rem" ratio="1 / 1" className="w-full" />
                      )}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {product.sizes.length > 1 ? (
              <fieldset className="mt-8">
                <legend className="mb-3 font-semibold">{ui.size}</legend>
                <div className="grid grid-cols-2 gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      aria-pressed={s.key === size.key}
                      onClick={() => choose("co", s.key)}
                      className={cn(option, "flex-col items-start gap-0 px-4 py-2.5")}
                    >
                      <span className="font-semibold">{s.label}</span>
                      <span className="text-[0.9375rem] text-soft">{cmLabel(s, t)}</span>
                      <span className="text-[0.9375rem]">{money(s.price, t)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : (
              <p className="mt-8">
                <span className="font-semibold">{ui.dimensions}:</span> {cmLabel(size, t)}
              </p>
            )}

            {product.nameService.enabled && (
              <div className="mt-8">
                <label htmlFor="ten" className="font-semibold">
                  {fmt(ui.addName, { price: money(product.nameService.extra, t) })}
                </label>
                <input
                  id="ten"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={product.nameService.max}
                  placeholder={ui.addNameHint}
                  className="mt-2 h-12 w-full border border-edge bg-bg px-4 placeholder:text-soft"
                />
              </div>
            )}

            <ContactRow message={message} location="product" className="mt-8" />

            <ul className="mt-6 space-y-2 border-t border-line pt-6 text-[0.9375rem]">
              <li>{fmt(ui.leadNote, { days: daysLabel(product, t) })}</li>
              <li>{fmt(ui.confirmNote, { shop: site.name })}</li>
              <li>
                {returns.text}{" "}
                <Link href={returns.href} className="underline underline-offset-4 hover:text-accent">
                  {returns.label}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <section
        aria-labelledby="thong-tin"
        className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-[1.25fr_1fr] lg:gap-14 xl:gap-20"
      >
        <div>
          <h2 id="thong-tin" className="text-title">
            {fmt(ui.infoOf, { name: product.name })}
          </h2>
          <p className="mt-4 max-w-[60ch] text-soft">{product.description}</p>
          <dl className="mt-8 border-t border-line">
            {facts.map(([k, v]) => (
              <div
                key={k}
                className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-3 sm:grid-cols-[12rem_1fr]"
              >
                <dt className="text-soft">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <SizeCompare size={size} name={product.name} />
          {children}
        </div>
      </section>

      <div className="sticky bottom-0 z-30 -mx-5 mt-12 flex items-center gap-4 border-t border-line bg-bg px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:-mx-10 md:px-10 lg:hidden">
        <p className="min-w-0 grow leading-tight">
          <span className="block font-semibold">{money(total, t)}</span>
          <span className="block truncate text-sm text-soft">
            {product.variants.length > 1 ? `${variant.label}, ${sizeName(size, t)}` : cmLabel(size, t)}
          </span>
        </p>
        <ChannelButton
          channel={channels[0]}
          message={message}
          location="product_bar"
          className={buttonClass("primary", "shrink-0")}
        >
          {fmt(ui.chat, { channel: channels[0].label })}
        </ChannelButton>
      </div>
    </>
  );
}
