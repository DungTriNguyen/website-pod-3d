import { FaqView, infoMeta } from "@/views/info";

export const metadata = infoMeta("vi", "faq");
export default function Page() {
  return <FaqView locale="vi" />;
}
