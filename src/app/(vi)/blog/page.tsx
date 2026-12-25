import { BlogView, blogMeta } from "@/views/blog";

export const metadata = blogMeta("vi");
export default function Page() {
  return <BlogView locale="vi" />;
}
