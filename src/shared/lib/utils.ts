import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** text-hero, text-title là cỡ chữ riêng của web, phải khai báo để không bị gộp nhầm với màu chữ */
const twMerge = extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: ["hero", "title"] }] } } });
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** Địa chỉ đầy đủ cho canonical, sitemap, ảnh chia sẻ. Trang tĩnh nên SITE_URL được đọc lúc build. */
export const absoluteUrl = (path: string) =>
  new URL(path, process.env.SITE_URL || "http://localhost:3000").toString().replace(/\/$/, "");

export const mediaSrc = (m: { id: string; widths: number[] }, width = m.widths.at(-1)!) =>
  `/media/${m.id}-${width}.webp`;
export const mediaSrcSet = (m: { id: string; widths: number[] }) =>
  m.widths.map((w) => `${mediaSrc(m, w)} ${w}w`).join(", ");
