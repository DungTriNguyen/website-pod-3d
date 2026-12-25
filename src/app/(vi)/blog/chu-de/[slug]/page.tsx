import { BlogView, topicMeta, topicParams } from "@/views/blog";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => topicParams("vi");
export const generateMetadata = async ({ params }: Props) => topicMeta("vi", (await params).slug);
export default async function Page({ params }: Props) {
  return <BlogView locale="vi" topic={(await params).slug} />;
}
