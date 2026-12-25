import Link from "next/link";
import type { TopicId } from "@/domain/post";
import { type Dict, href } from "@/i18n";

const pill =
  "flex min-h-11 items-center rounded-full border border-edge px-5 transition-colors hover:border-fg aria-[current=page]:border-red aria-[current=page]:bg-red aria-[current=page]:text-white";

/** Chỉ hiện chủ đề đã có bài. */
export function TopicNav({ topics, current, t }: { topics: TopicId[]; current?: TopicId; t: Dict }) {
  const blog = t.pages.blog;
  return (
    <nav aria-label={blog.topicsNav} className="mt-8">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link href={href(t.locale, "blog")} aria-current={current ? undefined : "page"} className={pill}>
            {blog.all}
          </Link>
        </li>
        {topics.map((id) => (
          <li key={id}>
            <Link
              href={href(t.locale, "topic", blog.topics[id].slug)}
              aria-current={current === id ? "page" : undefined}
              className={pill}
            >
              {blog.topics[id].name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
