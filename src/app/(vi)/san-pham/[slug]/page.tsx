import { ProductView, productMeta, productParams } from "@/views/product";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => productParams("vi");
export const generateMetadata = async ({ params }: Props) => productMeta("vi", (await params).slug);
export default async function Page({ params }: Props) {
  return <ProductView locale="vi" slug={(await params).slug} />;
}
