import { ContactView, infoMeta } from "@/views/info";

export const metadata = infoMeta("vi", "contact");
export default function Page() {
  return <ContactView locale="vi" />;
}
