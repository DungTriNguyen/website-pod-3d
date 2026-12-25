import type { Product } from "@/domain/product";
import type { ClientDict } from "@/i18n";
import { cn } from "@/shared/lib/utils";
import { ProductCard } from "./product-card";

/** Lưới sản phẩm: 2 cột trên điện thoại, 4 cột từ máy tính bảng. */
export function ProductGrid({
  products,
  t,
  morph,
  className,
}: {
  products: Product[];
  t: Pick<ClientDict, "locale" | "ui">;
  morph?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn("grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6", className)}>
      {products.map((p) => (
        <li key={p.slug}>
          <ProductCard product={p} t={t} morph={morph} sizes="(min-width: 768px) 22vw, 46vw" />
        </li>
      ))}
    </ul>
  );
}
