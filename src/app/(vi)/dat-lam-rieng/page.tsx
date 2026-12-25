import { CustomView, infoMeta } from "@/views/info";

export const metadata = infoMeta("vi", "custom");
export default function Page() {
  return <CustomView locale="vi" />;
}
