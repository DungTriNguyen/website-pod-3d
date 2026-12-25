import { CustomView, infoMeta } from "@/views/info";

export const metadata = infoMeta("en", "custom");
export default function Page() {
  return <CustomView locale="en" />;
}
