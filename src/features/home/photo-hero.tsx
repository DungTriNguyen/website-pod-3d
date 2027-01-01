import Link from "next/link";
import type { HeroSlide } from "@/domain/product";
import { type Dict, fmt, href } from "@/i18n";
import { priceLabel } from "@/i18n/format";
import { site } from "@/shared/config/site";
import { cn } from "@/shared/lib/utils";
import { Picture, buttonClass } from "@/shared/ui";

/**
 * Ảnh món hàng phủ kín đầu trang, cứ 6 giây đổi sang món khác (CSS, không chờ JavaScript).
 * Ảnh đầu nằm dưới cùng và không bao giờ ẩn, nên trang mở ra là thấy ngay; ba ảnh sau lần lượt hiện đè lên.
 * Hàng tên món ở đáy có vạch chạy cho biết ảnh nào đang hiện. Khách bật giảm chuyển động thì chỉ thấy ảnh đầu.
 * Lớp phủ màu mực đặc (không gradient) giữ chữ trắng đọc rõ trên mọi ảnh.
 */
export function PhotoHero({ slides, t }: { slides: HeroSlide[]; t: Dict }) {
  const home = t.pages.home;
  const borrowed = slides.some((s) => s.image.credit);
  return (
    <section className="on-ink relative isolate flex h-[calc(100svh-6.25rem)] max-h-[54rem] min-h-[38rem] flex-col justify-end overflow-hidden bg-ink text-white lg:h-[calc(100svh-7.25rem)]">
      <div aria-hidden className="absolute inset-0 -z-10">
        {slides.map((s, i) => (
          <div
            key={s.image.id}
            className={cn("absolute inset-0", i > 0 && "hero-slide")}
            style={{ animationDelay: `${i * 6}s` }}
          >
            <Picture
              image={s.image}
              alt=""
              sizes="100vw"
              priority={i === 0 ? true : "low"}
              focus={s.focus}
              className="size-full bg-ink"
              imgClassName="hero-zoom"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-ink/50" />
      </div>
      {borrowed && (
        <p className="absolute top-4 right-4 rounded-full bg-white px-2.5 py-0.5 text-sm text-ink md:top-6 md:right-6">
          {t.ui.illustrative}
        </p>
      )}
      <div className="wrap pb-6 lg:pb-10">
        <h1 className="max-w-[11ch] text-[clamp(3.25rem,1.6rem+6vw,8rem)] leading-[1.12] font-semibold tracking-[-0.035em]">
          {site.tagline[t.locale]}
        </h1>
        <p className="mt-5 max-w-[42ch] text-lg">{fmt(home.lead, { shop: site.name })}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={href(t.locale, "products")} className={buttonClass("primary")}>
            {home.cta}
          </Link>
          {site.customOrders && (
            <Link
              href={href(t.locale, "custom")}
              className={buttonClass("outline", "border-white/60 text-white hover:border-white")}
            >
              {t.nav.custom}
            </Link>
          )}
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-6 md:grid-cols-4 lg:mt-14">
          {slides.map(({ image, product }, i) => (
            <li key={image.id} className="relative border-t border-white/30">
              <span
                aria-hidden
                className="hero-tick absolute -top-px left-0 h-0.5 w-full origin-left bg-white"
                style={{ animationDelay: `${i * 6}s` }}
              />
              <Link
                href={href(t.locale, "product", product.slug)}
                className="flex min-h-14 flex-col justify-center py-2 hover:underline"
              >
                <span className="font-semibold">{product.name}</span>
                <span className="text-[0.9375rem] text-white/80">{priceLabel(product, t)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
