import { infoMeta } from "@/views/info";
import { PolicyView } from "@/views/policy";

export const metadata = infoMeta("en", "policy");
export default function Page() {
  return <PolicyView locale="en" />;
}
