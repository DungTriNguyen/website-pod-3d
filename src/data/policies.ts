import termsJson from "@/content/terms.json";
import { type Locale, fmt } from "@/domain/l10n";
import type { Policy } from "@/domain/post";
import { policySchema, termsSchema } from "@/domain/schema";
import { linkTranslations, readDocuments } from "./documents";
import { renderMarkdown } from "./markdown";

const files = import.meta.glob("../content/policies/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** Các con số trong chính sách: số ngày đổi trả, mức cọc… Sửa ở src/content/terms.json, chỗ nào nhắc tới cũng đổi theo. */
export const terms = termsSchema.parse(termsJson);

const policies: Record<Locale, (Policy & { order: number })[]> = { vi: [], en: [] };
for (const { path, id, locale, meta, body } of readDocuments(files, policySchema)) {
  const text = fmt(body, terms);
  const hole = /\{\w+\}/.exec(text);
  if (hole) throw new Error(`${path}: terms.json không có ${hole[0]}`);
  policies[locale].push({ ...meta, id, slugs: {}, ...renderMarkdown(text) });
}
for (const list of Object.values(policies)) list.sort((a, b) => a.order - b.order);
linkTranslations(policies);

export const getPolicies = (locale: Locale): Policy[] => policies[locale];
export const getPolicy = (locale: Locale, slug: string): Policy | undefined =>
  policies[locale].find((p) => p.slug === slug);
/** Tìm theo tên file, dùng khi trang khác muốn dẫn link tới một chính sách cụ thể */
export function getPolicyById(locale: Locale, id: string): Policy {
  const p = policies[locale].find((x) => x.id === id);
  if (!p) throw new Error(`Không có chính sách ${id} ở bản ${locale}`);
  return p;
}
