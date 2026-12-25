import type { Locale } from "@/domain/l10n";
import type { Post, TopicId } from "@/domain/post";
import { postSchema } from "@/domain/schema";
import { getProduct } from "./catalog";
import { linkTranslations, readDocuments } from "./documents";
import { renderMarkdown } from "./markdown";
import { getMedia } from "./media";

/** Mỗi bài là một file: <tên>.vi.md, bản dịch là <tên>.en.md. Thiếu bản dịch thì bài chỉ hiện ở ngôn ngữ đang có. */
const files = import.meta.glob("../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const posts: Record<Locale, Post[]> = { vi: [], en: [] };
for (const { path, id, locale, meta, body } of readDocuments(files, postSchema)) {
  for (const slug of meta.products)
    if (!getProduct(locale, slug)) throw new Error(`${path} nhắc tới sản phẩm không có: ${slug}`);
  posts[locale].push({
    ...meta,
    id,
    updated: meta.updated ?? meta.date,
    cover: getMedia(meta.cover, meta.coverAlt),
    ...renderMarkdown(body),
    // Khoảng 220 từ mỗi phút
    minutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)),
    slugs: {},
  });
}
for (const list of Object.values(posts)) list.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
linkTranslations(posts);

export const getPosts = (locale: Locale, topic?: TopicId) =>
  topic ? posts[locale].filter((p) => p.topic === topic) : posts[locale];
export const getPost = (locale: Locale, slug: string) => posts[locale].find((p) => p.slug === slug);
/** Cùng chủ đề trước, rồi tới bài mới */
export const getMorePosts = (locale: Locale, post: Post, limit = 3) =>
  posts[locale]
    .filter((p) => p.id !== post.id)
    .sort((a, b) => Number(b.topic === post.topic) - Number(a.topic === post.topic))
    .slice(0, limit);
