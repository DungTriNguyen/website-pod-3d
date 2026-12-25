import { PostView, postMeta, postParams } from "@/views/blog";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => postParams("vi");
export const generateMetadata = async ({ params }: Props) => postMeta("vi", (await params).slug);
export default async function Page({ params }: Props) {
  return <PostView locale="vi" slug={(await params).slug} />;
}
