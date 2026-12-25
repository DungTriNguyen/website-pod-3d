import { getPosts } from "@/data";
import { type Locale, getDict, href } from "@/i18n";
import { absoluteUrl } from "@/shared/lib/utils";

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function feedXml(locale: Locale) {
  const { blog } = getDict(locale).pages;
  const items = getPosts(locale).map((p) => {
    const url = absoluteUrl(href(locale, "post", p.slug));
    return `<item><title>${xml(p.title)}</title><link>${url}</link><guid>${url}</guid><description>${xml(p.summary)}</description><category>${xml(blog.topics[p.topic].name)}</category><pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${xml(blog.feed)}</title>
<link>${absoluteUrl(href(locale, "blog"))}</link>
<atom:link href="${absoluteUrl(`/feed/${locale}.xml`)}" rel="self" type="application/rss+xml"/>
<description>${xml(blog.description)}</description>
<language>${locale}</language>
${items.join("\n")}
</channel></rss>
`;
}
