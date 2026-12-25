import { ProductsView, productsMeta } from "@/views/products";

export const metadata = productsMeta("en");
export default function Page() {
  return <ProductsView locale="en" />;
}
