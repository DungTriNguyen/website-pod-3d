import { ProductsView, productsMeta } from "@/views/products";

export const metadata = productsMeta("vi");
export default function Page() {
  return <ProductsView locale="vi" />;
}
