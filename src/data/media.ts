import sourcesJson from "@/content/image-sources.json";
import manifestJson from "@/content/generated/media-manifest.json";
import type { Media } from "@/domain/product";

const manifest = manifestJson as Record<string, Omit<Media, "id" | "alt">>;
/** Ảnh mượn của người khác: mã ảnh tới tên người chụp. Ảnh tự chụp ghi giấy phép "Ảnh của Dozu". */
const borrowed = new Map(
  (sourcesJson as { id: string; author: string; license: string }[])
    .filter((s) => s.license !== "Ảnh của Dozu")
    .map((s) => [s.id, s.author]),
);

export function getMedia(id: string, alt = ""): Media {
  const entry = manifest[id];
  if (!entry) throw new Error(`Thiếu ảnh "${id}". Khai báo trong image-sources.json rồi chạy npm run images.`);
  const credit = borrowed.get(id);
  return { id, alt, ...entry, ...(credit && { credit }) };
}
