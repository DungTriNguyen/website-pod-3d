import { ProductView, productMeta, productParams } from "@/views/product";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => productParams("en");
export const generateMetadata = async ({ params }: Props) => productMeta("en", (await params).slug);
export default async function Page({ params }: Props) {
  return <ProductView locale="en" slug={(await params).slug} />;
}
