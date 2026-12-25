import { HomeView, homeMeta } from "@/views/home";

export const metadata = homeMeta("vi");
export default function Page() {
  return <HomeView locale="vi" />;
}
