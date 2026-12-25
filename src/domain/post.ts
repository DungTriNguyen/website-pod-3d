import type { Media } from "./product";
import type { topicIds } from "./schema";

export type TopicId = (typeof topicIds)[number];
export type Heading = { id: string; text: string };
export type Post = {
  /** Tên chung của hai bản dịch, lấy từ tên file */
  id: string;
  slug: string;
  title: string;
  summary: string;
  topic: TopicId;
  cover: Media;
  date: string;
  updated: string;
  products: string[];
  html: string;
  headings: Heading[];
  minutes: number;
  /** Đường dẫn của bài ở từng ngôn ngữ đang có */
  slugs: Partial<Record<"vi" | "en", string>>;
};
export type PostSummary = Omit<Post, "html" | "headings">;

export type Collection = {
  id: string;
  slug: string;
  name: string;
  lead: string;
  body: string[];
  cover: Media;
  products: string[];
  season: { from: string; to: string } | null;
};
export type FaqItem = { q: string; a: string; home: boolean };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };
export type Policy = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  updated: string;
  html: string;
  headings: Heading[];
  /** Đường dẫn của trang ở từng ngôn ngữ đang có */
  slugs: Partial<Record<"vi" | "en", string>>;
};
export type Review = {
  author: string;
  text: string;
  stars: number;
  date: string;
  channel: string;
  photo: Media | null;
  sample: boolean;
  product: { slug: string; name: string; image: Media };
};
