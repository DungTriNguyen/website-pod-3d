import { type Choice, type CustomRequest, customFields, totalPrice, wantsName } from "@/domain/message";
import { fmt } from "@/domain/l10n";
import { cmLabel, dateLabel, money } from "./format";
import type { ClientDict } from "./index";

const lines = (rows: (string | false)[]) => rows.filter(Boolean).join("\n");

/** Tin hỏi mua, viết bằng ngôn ngữ khách đang xem. Mã sản phẩm luôn có để chủ shop tra được. */
export function orderMessage(c: Choice, url: string, shop: string, t: ClientDict) {
  return lines([
    fmt(t.msg.order, { shop, name: c.product.name, sku: c.product.sku }),
    `${c.product.variantLabel}: ${c.variant.label}`,
    fmt(t.msg.size, { size: c.size.label, cm: cmLabel(c.size, t) }),
    wantsName(c.product, c.name) && fmt(t.msg.addName, { name: c.name!.trim() }),
    fmt(t.msg.price, { price: money(totalPrice(c), t) }),
    url,
  ]);
}

export function customMessage(r: CustomRequest, shop: string, t: ClientDict) {
  const value = (key: keyof CustomRequest) => (key === "date" && r.date ? dateLabel(r.date, t) : r[key].trim());
  return lines([
    fmt(t.msg.custom, { shop }),
    ...customFields.map((key) => !!value(key) && `${t.msg.customRows[key]}: ${value(key)}`),
    t.msg.customEnd,
  ]);
}
