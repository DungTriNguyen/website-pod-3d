import type { z } from "zod";

/** Khối khai báo giữa hai dòng ---, mỗi dòng "khóa: giá trị"; products là danh sách cách nhau bằng dấu phẩy. */
export function parseFrontMatter<S extends z.ZodType>(source: string, file: string, schema: S) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
  if (!m) throw new Error(`${file}: thiếu khối khai báo --- ở đầu bài`);
  const fields: Record<string, string | string[]> = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const at = line.indexOf(":");
    if (at < 1) throw new Error(`${file}: dòng khai báo sai: ${line}`);
    const key = line.slice(0, at).trim();
    const value = line.slice(at + 1).trim();
    fields[key] = key === "products" ? value.split(/\s*,\s*/).filter(Boolean) : value;
  }
  const parsed = schema.safeParse(fields);
  if (!parsed.success)
    throw new Error(`${file}: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  return { meta: parsed.data, body: m[2].trim() };
}
