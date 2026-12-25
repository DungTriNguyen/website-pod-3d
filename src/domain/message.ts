import type { Product, Size, Variant } from "./product";

export type Choice = { product: Product; variant: Variant; size: Size; name?: string };

export const wantsName = (p: Product, name?: string) => p.nameService.enabled && !!name?.trim();

export const totalPrice = ({ product, size, name }: Pick<Choice, "product" | "size" | "name">) =>
  size.price + (wantsName(product, name) ? product.nameService.extra : 0);

export const customFields = ["what", "size", "color", "quantity", "date", "budget"] as const;
export type CustomRequest = Record<(typeof customFields)[number], string>;
