import manifestJson from "@/content/generated/media-manifest.json";
import type { Media } from "@/domain/product";

const manifest = manifestJson as Record<string, Omit<Media, "id" | "alt">>;

export function getMedia(id: string, alt = ""): Media {
  const entry = manifest[id];
  if (!entry) throw new Error(`Thiếu ảnh "${id}". Khai báo trong image-sources.json rồi chạy npm run images.`);
  return { id, alt, ...entry };
}
