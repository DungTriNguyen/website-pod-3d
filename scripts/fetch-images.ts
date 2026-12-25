/**
 * Tải ảnh gốc khai báo trong src/content/image-sources.json về assets-src/ (không commit).
 * Ảnh đã có thì bỏ qua, nên chạy lại bao nhiêu lần cũng được. Chạy: npm run images:fetch
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";

type Source = { id: string; url?: string };
const OUT = "assets-src";

const sources: Source[] = JSON.parse(await readFile("src/content/image-sources.json", "utf8"));
await mkdir(OUT, { recursive: true });

const failed: string[] = [];
const queue = sources.filter((s) => s.url && !existsSync(`${OUT}/${s.id}.jpg`));
async function worker() {
  for (let s = queue.shift(); s; s = queue.shift()) {
    try {
      const res = await fetch(s.url!, { signal: AbortSignal.timeout(30_000) });
      if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error(`HTTP ${res.status}`);
      await writeFile(`${OUT}/${s.id}.jpg`, Buffer.from(await res.arrayBuffer()));
      console.log("đã tải", s.id);
    } catch (e) {
      failed.push(`${s.id}: ${e instanceof Error ? e.message : e}`);
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
if (failed.length) {
  console.error(`Lỗi ${failed.length} ảnh:\n${failed.join("\n")}`);
  process.exit(1);
}
