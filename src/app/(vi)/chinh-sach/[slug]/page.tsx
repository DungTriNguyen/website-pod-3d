import { PolicyPageView, policyPageMeta, policyParams } from "@/views/policy";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => policyParams("vi");
export const generateMetadata = async ({ params }: Props) => policyPageMeta("vi", (await params).slug);
export default async function Page({ params }: Props) {
  return <PolicyPageView locale="vi" slug={(await params).slug} />;
}
