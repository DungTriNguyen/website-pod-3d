import Link from "next/link";
import type { PostSummary } from "@/domain/post";
import { type Dict, fmt, href } from "@/i18n";
import { dateLabel } from "@/i18n/format";
import { cn } from "@/shared/lib/utils";
import { Picture } from "@/shared/ui";

/** lead: bài mới nhất, ảnh và chữ nằm cạnh nhau. */
export function PostCard({
  post,
  t,
  lead = false,
  heading: Heading = "h2",
}: {
  post: PostSummary;
  t: Dict;
  lead?: boolean;
  heading?: "h2" | "h3";
}) {
  const { topics, minutes } = t.pages.blog;
  return (
    <article className={cn("group relative", lead && "grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-14")}>
      <Picture
        image={post.cover}
        alt=""
        fx={lead ? undefined : "print"}
        priority={lead}
        sizes={lead ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw"}
        ratio="3 / 2"
        imgClassName="transition-[scale] duration-700 ease-out-soft group-hover:scale-[1.03]"
      />
      <div className={cn(!lead && "mt-4")}>
        <Heading className={cn("leading-snug font-semibold", lead ? "text-title" : "text-xl")}>
          <Link
            href={href(t.locale, "post", post.slug)}
            className="group-hover:text-accent after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </Heading>
        <p className={cn("mt-2 text-soft", lead ? "text-lg" : "line-clamp-3")}>{post.summary}</p>
        <p className="mt-3 text-[0.9375rem]">
          {topics[post.topic].name}, <time dateTime={post.date}>{dateLabel(post.date, t)}</time>,{" "}
          {fmt(minutes, { n: post.minutes })}
        </p>
      </div>
    </article>
  );
}
