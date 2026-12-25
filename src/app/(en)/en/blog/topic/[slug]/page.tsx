import { BlogView, topicMeta, topicParams } from "@/views/blog";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => topicParams("en");
export const generateMetadata = async ({ params }: Props) => topicMeta("en", (await params).slug);
export default async function Page({ params }: Props) {
  return <BlogView locale="en" topic={(await params).slug} />;
}
