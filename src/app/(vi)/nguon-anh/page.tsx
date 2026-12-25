import { CreditsView, infoMeta } from "@/views/info";

export const metadata = infoMeta("vi", "credits");
export default function Page() {
  return <CreditsView locale="vi" />;
}
