import { type Product, type Size, minPrice } from "@/domain/product";
import { fmt } from "@/domain/l10n";
import type { ClientDict } from "./index";

type T = Pick<ClientDict, "locale" | "ui">;

export const digits = (n: number, { locale }: Pick<T, "locale">) =>
  String(n).replace(/\B(?=(\d{3})+$)/g, locale === "vi" ? "." : ",");
/** 289.000đ ở bản tiếng Việt, 289,000 VND ở bản tiếng Anh */
export const money = (n: number, t: Pick<T, "locale">) => `${digits(n, t)}${t.locale === "vi" ? "đ" : " VND"}`;
export const priceLabel = (p: Pick<Product, "sizes">, t: T) => {
  const low = money(minPrice(p), t);
  return new Set(p.sizes.map((s) => s.price)).size > 1 ? fmt(t.ui.from, { price: low }) : low;
};
export const decimal = (n: number, { locale }: Pick<T, "locale">) =>
  locale === "vi" ? String(n).replace(".", ",") : String(n);
export const cmLabel = (s: Pick<Size, "cm">, t: Pick<T, "locale">) =>
  `${s.cm
    .filter(Boolean)
    .map((n) => decimal(n, t))
    .join(" x ")} cm`;
/** Tên cỡ đặt giữa câu: "cỡ nhỏ", nhưng cỡ áo vẫn là "cỡ XL" */
export const sizeName = (s: Pick<Size, "label">, t: T) =>
  fmt(t.ui.sizeInline, { size: s.label.length > 2 ? s.label.toLowerCase() : s.label });
export const daysLabel = (p: Pick<Product, "leadDays">, t: T) => fmt(t.ui.days, { a: p.leadDays[0], b: p.leadDays[1] });

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-24" thành 24/12/2026 hoặc 24 Dec 2026. Tự tính để máy chủ và máy khách luôn ra cùng một chữ. */
export const dateLabel = (iso: string, { locale }: Pick<T, "locale">) => {
  const [y, m, d] = iso.split("-");
  return locale === "vi" ? `${d}/${m}/${y}` : `${Number(d)} ${months[Number(m) - 1]} ${y}`;
};
