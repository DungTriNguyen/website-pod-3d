import { CreditsView, infoMeta } from "@/views/info";

export const metadata = infoMeta("en", "credits");
export default function Page() {
  return <CreditsView locale="en" />;
}
