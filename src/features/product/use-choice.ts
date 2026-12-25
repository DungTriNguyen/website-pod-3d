"use client";

import { useSyncExternalStore } from "react";
import type { Product, Size, Variant } from "@/domain/product";

const CHANGED = "dozu:choice";
const subscribe = (notify: () => void) => {
  window.addEventListener("popstate", notify);
  window.addEventListener(CHANGED, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(CHANGED, notify);
  };
};

/** Màu và cỡ đang chọn nằm trên đường link (?mau=, ?co=), nên khách gửi link là đúng món mình chọn. */
export function useChoice(product: Product) {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  const params = new URLSearchParams(search);
  const variant: Variant = product.variants.find((v) => v.key === params.get("mau")) ?? product.variants[0];
  const size: Size = product.sizes.find((s) => s.key === params.get("co")) ?? product.sizes[0];
  const choose = (key: "mau" | "co", value: string) => {
    const next = new URLSearchParams(window.location.search);
    next.set(key, value);
    window.history.replaceState(null, "", `${window.location.pathname}?${next}`);
    window.dispatchEvent(new Event(CHANGED));
  };
  return { variant, size, choose };
}
