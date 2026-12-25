import { PolicyPageView, policyPageMeta, policyParams } from "@/views/policy";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => policyParams("en");
export const generateMetadata = async ({ params }: Props) => policyPageMeta("en", (await params).slug);
export default async function Page({ params }: Props) {
  return <PolicyPageView locale="en" slug={(await params).slug} />;
}
