import { FaqView, infoMeta } from "@/views/info";

export const metadata = infoMeta("en", "faq");
export default function Page() {
  return <FaqView locale="en" />;
}
