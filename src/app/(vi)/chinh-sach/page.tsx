import { infoMeta } from "@/views/info";
import { PolicyView } from "@/views/policy";

export const metadata = infoMeta("vi", "policy");
export default function Page() {
  return <PolicyView locale="vi" />;
}
