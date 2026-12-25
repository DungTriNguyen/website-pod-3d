"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { fmt } from "@/domain/l10n";
import type { Review } from "@/domain/post";
import { useI18n } from "@/i18n/client";
import { dateLabel } from "@/i18n/format";
import { useDragScroll } from "@/shared/lib/drag-scroll";
import { cn } from "@/shared/lib/utils";
import { Picture } from "@/shared/ui";

const arrow =
  "grid size-12 place-items-center rounded-full border border-edge transition-colors hover:border-fg disabled:opacity-40";
const card = "review-card flex h-full flex-col bg-panel p-6 md:p-8";
const slot = "w-[86%] shrink-0 snap-center sm:w-96 lg:w-[27rem]";

/**
 * Dải đánh giá vuốt bằng tay hoặc kéo bằng chuột. Tấm ở giữa to rõ, hai bên lùi lại một chút (CSS scroll-driven, trình duyệt cũ thì các tấm bằng nhau).
 * Phỏng theo ReviewLens và PrintCarousel của Fragma UI (MIT, xem THIRD_PARTY.md).
 * Đánh giá ví dụ (sample: true) luôn mang nhãn trên thẻ, để không ai nhầm là lời khách thật.
 */
export function ReviewSlider({
  reviews,
  title,
  note,
}: {
  reviews: Review[];
  title: string;
  /** Dòng chữ dưới tiêu đề */
  note?: string;
}) {
  const t = useI18n();
  const { ui } = t;
  const track = useRef<HTMLUListElement>(null);
  useDragScroll(track);
  const [photoOnly, setPhotoOnly] = useState(false);
  const [edge, setEdge] = useState<"start" | "end" | "both" | null>("start");
  const withPhoto = reviews.filter((r) => r.photo);
  const shown = photoOnly ? withPhoto : reviews;
  const go = (step: number) => {
    const first = track.current?.children[0] as HTMLElement | undefined;
    track.current?.scrollBy({ left: step * ((first?.offsetWidth ?? 300) + 16), behavior: "smooth" });
  };
  const measure = (el: HTMLElement) => {
    const atStart = el.scrollLeft < 8;
    const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    setEdge(atStart && atEnd ? "both" : atStart ? "start" : atEnd ? "end" : null);
  };

  return (
    <section aria-labelledby="danh-gia" className="overflow-hidden py-16 lg:py-24">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 id="danh-gia" className="text-title">
            {title}
          </h2>
          {note && <p className="mt-3 max-w-[56ch] text-soft">{note}</p>}
          {withPhoto.length > 0 && withPhoto.length < reviews.length && (
            <label className="mt-2 flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                checked={photoOnly}
                onChange={(e) => {
                  setPhotoOnly(e.target.checked);
                  track.current?.scrollTo({ left: 0 });
                }}
                className="size-5 accent-red"
              />
              {ui.reviewsPhotoOnly}
            </label>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label={ui.reviewsPrev}
            disabled={edge === "start" || edge === "both"}
            onClick={() => go(-1)}
            className={arrow}
          >
            <ArrowLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            aria-label={ui.reviewsNext}
            disabled={edge === "end" || edge === "both"}
            onClick={() => go(1)}
            className={arrow}
          >
            <ArrowRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={title}
        onScroll={(e) => measure(e.currentTarget)}
        className="mt-8 no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[7%] sm:px-[max(2.5rem,calc((100vw-79rem)/2))]"
      >
        {shown.map((r) => (
          <li key={`${r.author}-${r.date}-${r.product.slug}`} className={slot}>
            <figure className={card}>
              <div className="flex min-h-7 items-center justify-between gap-4">
                <Stars n={r.stars} label={fmt(ui.reviewsStars, { n: r.stars })} />
                {r.sample && (
                  <span className="rounded-full border border-edge px-3 text-[0.9375rem]">{ui.reviewsSampleTag}</span>
                )}
              </div>
              <blockquote className="mt-4 text-lg">{r.text}</blockquote>
              {r.photo && <Picture image={r.photo} sizes="25rem" ratio="3 / 2" className="mt-5" />}
              <figcaption className="mt-auto flex items-center gap-4 pt-6">
                <Picture
                  image={r.product.image}
                  alt=""
                  sizes="3.5rem"
                  ratio="1 / 1"
                  className="w-14 shrink-0 rounded-full"
                />
                <span className="min-w-0">
                  <span className="block font-semibold">{r.author}</span>
                  <Link
                    href={t.to("product", r.product.slug)}
                    className="block underline underline-offset-4 hover:text-accent"
                  >
                    {r.product.name}
                  </Link>
                  <span className="block text-[0.9375rem] text-soft">
                    {fmt(ui.reviewsVia, { channel: r.channel })}, {dateLabel(r.date, t)}
                  </span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

const Stars = ({ n, label }: { n: number; label: string }) => (
  <span className="flex gap-1">
    <span className="sr-only">{label}</span>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} aria-hidden className={cn("size-5", i <= n ? "fill-accent text-accent" : "text-edge")} />
    ))}
  </span>
);
