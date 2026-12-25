import { PostView, postMeta, postParams } from "@/views/blog";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => postParams("en");
export const generateMetadata = async ({ params }: Props) => postMeta("en", (await params).slug);
export default async function Page({ params }: Props) {
  return <PostView locale="en" slug={(await params).slug} />;
}
