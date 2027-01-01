import type { z } from "zod";
import type { Localized } from "./l10n";
import type { categorySchema, imageSourceSchema, productSchema } from "./schema";

/** Bảng màu dùng chung cho bộ lọc và ô chọn màu. Thêm màu mới: thêm một dòng ở đây và tên màu trong src/i18n. */
export const colors = {
  trang: "#f7f5f0",
  den: "#26253a",
  xam: "#a9abb3",
  do: "#d93312",
  cam: "#ee7a2b",
  vang: "#f2b01e",
  la: "#4f9a5b",
  troi: "#8fc7de",
  hong: "#efa7b4",
  tim: "#6d5a9c",
  nau: "#96684a",
  "nhieu-mau": null,
} as const;
export type ColorKey = keyof typeof colors;

export const occasions = ["sinh-nhat", "tan-gia", "goc-lam-viec", "cho-be", "nguoi-thuong"] as const;
export type OccasionKey = (typeof occasions)[number];

export const techniques = ["in-3d", "pod"] as const;
export type TechniqueKey = (typeof techniques)[number];

export const tileTones = ["red", "sky", "ink", "mist"] as const;

export type Media = {
  id: string;
  width: number;
  height: number;
  widths: number[];
  blur: string;
  alt: string;
  /** Tên người chụp khi ảnh mượn của người khác. Có tên thì trên web ghi "Ảnh minh họa". */
  credit?: string;
};
/** Video tự lưu (src) hoặc nằm trên YouTube (youtube). Ảnh bìa luôn có để trang không phải tải video trước. */
export type Video = { poster: Media; label: string; seconds: number; date: string; src?: string; youtube?: string };
export type GalleryItem = ({ kind: "image" } & Media) | ({ kind: "video" } & Video);

type ProductText = Localized<z.output<typeof productSchema>>;
export type Size = ProductText["sizes"][number];
export type Variant = Omit<ProductText["variants"][number], "images"> & { images: Media[] };
export type Product = Omit<ProductText, "variants" | "photos" | "videos" | "night"> & {
  variants: Variant[];
  /** Ảnh dùng chung cho mọi màu: cận cảnh, ảnh trong phòng, ảnh khách gửi */
  photos: Media[];
  videos: Video[];
  /** Ảnh lúc đèn sáng, thay ảnh chính khi web đang ở nền tối */
  night: Media | null;
};

/** Một ảnh nền đầu trang chủ và món hàng trong ảnh */
export type HeroSlide = { image: Media; product: Product; focus?: string };

export type Category = Omit<Localized<z.output<typeof categorySchema>>, "cover"> & { cover: Media; count: number };
export type ImageSource = z.output<typeof imageSourceSchema>;

export const minPrice = (p: Pick<Product, "sizes">) => Math.min(...p.sizes.map((s) => s.price));
export const maxPrice = (p: Pick<Product, "sizes">) => Math.max(...p.sizes.map((s) => s.price));

/** Bộ ảnh của một màu: ảnh của màu đó, rồi video, rồi ảnh dùng chung. Video đứng thứ hai để khách thấy sớm. */
export function galleryOf(product: Product, variant: Variant): GalleryItem[] {
  const [first, ...rest] = variant.images;
  return [
    { kind: "image", ...first },
    ...product.videos.map((v) => ({ kind: "video" as const, ...v })),
    ...[...rest, ...product.photos].map((m) => ({ kind: "image" as const, ...m })),
  ];
}
