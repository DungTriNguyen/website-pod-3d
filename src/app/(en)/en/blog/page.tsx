import { BlogView, blogMeta } from "@/views/blog";

export const metadata = blogMeta("en");
export default function Page() {
  return <BlogView locale="en" />;
}
