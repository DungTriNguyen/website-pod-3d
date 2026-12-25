import { ContactView, infoMeta } from "@/views/info";

export const metadata = infoMeta("en", "contact");
export default function Page() {
  return <ContactView locale="en" />;
}
