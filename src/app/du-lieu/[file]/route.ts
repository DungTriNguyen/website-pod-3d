import { getPosts, getProducts } from "@/data";
import { toCardData } from "@/features/catalog";
import { toSearchData } from "@/features/search";
import { type Locale, getDict, locales } from "@/i18n";

export const dynamic = "force-static";
export const dynamicParams = false;

const files = {
  /** Tên, giá, ảnh gọn của mọi món, cho hàng "Bạn vừa xem" */
  mon: (l: Locale) => getProducts(l).map((p) => toCardData(p, getDict(l))),
  /** Thêm phần chữ để tìm, cho ô tìm trên đầu trang */
  tim: (l: Locale) => toSearchData(getProducts(l), getPosts(l), getDict(l)),
};

export const generateStaticParams = () =>
  Object.keys(files).flatMap((name) => locales.map((l) => ({ file: `${name}.${l}.json` })));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const [name, locale] = (await params).file.split(".") as [keyof typeof files, Locale];
  return Response.json(files[name](locale));
}
