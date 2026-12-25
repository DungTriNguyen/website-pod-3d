import type { z } from "zod";
import { parseFrontMatter } from "@/domain/front-matter";
import { type Locale, locales } from "@/domain/l10n";

type Slugs = Partial<Record<Locale, string>>;

/** Đọc một thư mục Markdown: mỗi trang là <tên>.vi.md, bản dịch là <tên>.en.md. */
export function readDocuments<S extends z.ZodType>(files: Record<string, string>, schema: S) {
  return Object.entries(files).map(([path, source]) => {
    const name = /([a-z0-9-]+)\.(vi|en)\.md$/.exec(path);
    if (!name) throw new Error(`${path}: tên file phải có dạng ten-bai.vi.md hoặc ten-bai.en.md`);
    return { path, id: name[1], locale: name[2] as Locale, ...parseFrontMatter(source, path, schema) };
  });
}

/** Nối các bản dịch của cùng một trang với nhau, và báo lỗi khi có hai trang trùng địa chỉ. */
export function linkTranslations(lists: Record<Locale, { id: string; slug: string; slugs: Slugs }[]>) {
  for (const list of Object.values(lists)) {
    if (new Set(list.map((p) => p.slug)).size !== list.length)
      throw new Error(`Có hai trang trùng slug: ${list.map((p) => p.slug).join(", ")}`);
    for (const p of list)
      for (const l of locales) {
        const twin = lists[l].find((x) => x.id === p.id);
        if (twin) p.slugs[l] = twin.slug;
      }
  }
}
