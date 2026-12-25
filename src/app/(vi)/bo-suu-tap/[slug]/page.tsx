import { CollectionView, collectionMeta, collectionParams } from "@/views/collections";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => collectionParams("vi");
export const generateMetadata = async ({ params }: Props) => collectionMeta("vi", (await params).slug);
export default async function Page({ params }: Props) {
  return <CollectionView locale="vi" slug={(await params).slug} />;
}
