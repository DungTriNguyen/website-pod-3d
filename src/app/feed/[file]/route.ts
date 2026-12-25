import { type Locale, locales } from "@/i18n";
import { feedXml } from "@/views/feed";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => locales.map((l) => ({ file: `${l}.xml` }));

/** /feed/vi.xml và /feed/en.xml: bài mới cho trình đọc RSS */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = (await params).file.replace(".xml", "") as Locale;
  return new Response(feedXml(locale), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
