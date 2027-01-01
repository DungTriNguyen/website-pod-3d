import type { Media } from "@/domain/product";
import { cn, mediaSrc, mediaSrcSet } from "@/shared/lib/utils";

/** Ảnh WebP nhiều cỡ, khung giữ tỷ lệ nên trang không nhảy khi ảnh tải xong. */
export function Picture({
  image,
  alt = image.alt,
  sizes,
  ratio,
  priority = false,
  className,
  imgClassName,
  fx,
  focus,
}: {
  image: Media;
  alt?: string;
  sizes: string;
  /** Tỷ lệ khung, ví dụ "4 / 5". Bỏ trống thì khung theo className. */
  ratio?: string;
  /** true: ảnh lớn nhất lúc mở trang, tải trước. "low": tải ngay nhưng nhường ảnh khác. Bỏ trống: chờ khách cuộn gần tới */
  priority?: boolean | "low";
  className?: string;
  imgClassName?: string;
  /** Hiệu ứng khi cuộn tới, xem src/features/motion */
  fx?: "print" | "drift" | "roll";
  /** Phần ảnh giữ lại khi khung cắt bớt, như object-position, ví dụ "50% 20%" */
  focus?: string;
}) {
  return (
    <span
      data-fx={fx}
      className={cn("relative block overflow-hidden bg-panel bg-cover bg-center", className)}
      style={{ aspectRatio: ratio, backgroundImage: `url(${image.blur})` }}
    >
      <img
        src={mediaSrc(image)}
        srcSet={mediaSrcSet(image)}
        sizes={sizes}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={priority ? "eager" : "lazy"}
        decoding={priority === true ? "sync" : "async"}
        fetchPriority={priority === true ? "high" : priority || "auto"}
        className={cn("absolute inset-0 size-full object-cover", imgClassName)}
        style={focus ? { objectPosition: focus } : undefined}
      />
    </span>
  );
}
