import { AboutView } from "@/views/about";
import { infoMeta } from "@/views/info";

export const metadata = infoMeta("vi", "about");
export default function Page() {
  return <AboutView locale="vi" />;
}
