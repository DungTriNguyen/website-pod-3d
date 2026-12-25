import { CategoryView, categoryMeta, categoryParams } from "@/views/products";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => categoryParams("vi");
export const generateMetadata = async ({ params }: Props) => categoryMeta("vi", (await params).slug);
export default async function Page({ params }: Props) {
  return <CategoryView locale="vi" slug={(await params).slug} />;
}
