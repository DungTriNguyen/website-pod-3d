import { CategoryView, categoryMeta, categoryParams } from "@/views/products";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => categoryParams("en");
export const generateMetadata = async ({ params }: Props) => categoryMeta("en", (await params).slug);
export default async function Page({ params }: Props) {
  return <CategoryView locale="en" slug={(await params).slug} />;
}
