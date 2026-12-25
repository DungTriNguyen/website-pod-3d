import { CollectionView, collectionMeta, collectionParams } from "@/views/collections";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => collectionParams("en");
export const generateMetadata = async ({ params }: Props) => collectionMeta("en", (await params).slug);
export default async function Page({ params }: Props) {
  return <CollectionView locale="en" slug={(await params).slug} />;
}
