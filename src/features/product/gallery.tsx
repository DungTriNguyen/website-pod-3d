"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, Play } from "lucide-react";
import { fmt } from "@/domain/l10n";
import type { GalleryItem } from "@/domain/product";
import { useI18n } from "@/i18n/client";
import { cn } from "@/shared/lib/utils";
import { Morph, Picture } from "@/shared/ui";
import { Lightbox } from "./lightbox";
import { useSlider } from "./use-slider";
import { VideoSlide } from "./video-slide";

const pictureOf = (m: GalleryItem) => (m.kind === "image" ? m : m.poster);
const round = "grid size-11 place-items-center rounded-full bg-white text-ink transition-colors hover:bg-sky";

/**
 * Một khung lớn vuốt được, dải ảnh nhỏ để nhảy tới ảnh bất kỳ, bấm vào ảnh thì xem toàn màn hình.
 * Có 1 hay 40 ảnh và video thì bố cục vẫn vậy; chỉ ảnh gần khung nhìn mới được tải.
 * Đổi màu thì truyền key khác để bộ ảnh quay về ảnh đầu.
 */
export function Gallery({ items, name, morph }: { items: GalleryItem[]; name: string; morph: string }) {
  const { ui } = useI18n();
  const { track, at, go, onScroll } = useSlider<HTMLUListElement>(items.length);
  const [open, setOpen] = useState(false);
  const many = items.length > 1;

  return (
    <div className="self-start lg:grid lg:grid-cols-[4.75rem_1fr] lg:gap-3">
      <div className={cn("group/stage relative -mx-5 md:mx-0", many ? "lg:order-2" : "lg:col-span-2")}>
        <Morph name={morph}>
          <ul
            ref={track}
            onScroll={onScroll}
            aria-label={fmt(ui.photosOf, { name })}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-panel"
          >
            {items.map((m, i) => (
              <li
                key={m.kind === "image" ? m.id : `video-${m.poster.id}`}
                aria-hidden={i !== at}
                inert={i !== at}
                className="relative aspect-square w-full shrink-0 snap-center snap-always md:aspect-[4/3] lg:aspect-square"
              >
                {m.kind === "image" ? (
                  <button
                    type="button"
                    aria-label={`${ui.zoom}: ${m.alt}`}
                    onClick={() => setOpen(true)}
                    className="absolute inset-0 cursor-zoom-in"
                  >
                    <Picture
                      image={m}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="size-full"
                      priority={i === 0}
                    />
                  </button>
                ) : (
                  <VideoSlide video={m} active={i === at && !open} />
                )}
              </li>
            ))}
          </ul>
        </Morph>
        {pictureOf(items[at]).credit && (
          <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-white px-4 py-1.5 text-[0.9375rem] text-ink">
            {ui.illustrative}
          </span>
        )}
        {items[at].kind === "image" && (
          <span aria-hidden className={cn(round, "pointer-events-none absolute top-4 right-4 !bg-white")}>
            <Maximize2 className="size-5" />
          </span>
        )}
        {many && items[at].kind === "image" && (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between">
            <span
              aria-live="polite"
              className="rounded-full bg-white px-4 py-1.5 text-[0.9375rem] text-ink tabular-nums"
            >
              {at + 1} / {items.length}
            </span>
            <span className="pointer-events-auto hidden gap-2 lg:flex">
              <button type="button" aria-label={ui.prev} onClick={() => go(at - 1)} className={round}>
                <ArrowLeft aria-hidden className="size-5" />
              </button>
              <button type="button" aria-label={ui.next} onClick={() => go(at + 1)} className={round}>
                <ArrowRight aria-hidden className="size-5" />
              </button>
            </span>
          </div>
        )}
      </div>
      {many && <Thumbs items={items} at={at} go={go} className="mt-3 lg:mt-0" vertical />}
      {open && (
        <Lightbox items={items} name={name} start={at} onClose={() => setOpen(false)} onMove={(i) => go(i, false)} />
      )}
    </div>
  );
}

export function Thumbs({
  items,
  at,
  go,
  vertical,
  className,
}: {
  items: GalleryItem[];
  at: number;
  go: (i: number) => void;
  /** Từ màn hình lớn thì xếp dọc bên trái khung ảnh */
  vertical?: boolean;
  className?: string;
}) {
  const { ui } = useI18n();
  const list = useRef<HTMLUListElement>(null);
  // Ảnh đang xem luôn nằm trong tầm nhìn của dải ảnh nhỏ, không kéo cả trang cuộn theo
  useEffect(() => {
    const ul = list.current;
    const li = ul?.children[at] as HTMLElement | undefined;
    if (!ul || !li) return;
    ul.scrollTo({
      left: li.offsetLeft - (ul.clientWidth - li.clientWidth) / 2,
      top: li.offsetTop - (ul.clientHeight - li.clientHeight) / 2,
      behavior: "smooth",
    });
  }, [at]);
  return (
    <div className={cn("relative", className)}>
      <ul
        ref={list}
        className={cn(
          "relative no-scrollbar flex gap-2 overflow-auto p-1",
          vertical && "lg:absolute lg:inset-0 lg:flex-col",
        )}
      >
        {items.map((m, i) => (
          <li key={m.kind === "image" ? m.id : `video-${m.poster.id}`} className="shrink-0">
            <button
              type="button"
              aria-label={m.kind === "image" ? fmt(ui.photoN, { n: i + 1 }) : fmt(ui.videoN, { name: m.label })}
              aria-current={i === at}
              onClick={() => go(i)}
              className="relative block w-16 opacity-70 outline-offset-1 transition-opacity hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:outline-2 aria-[current=true]:outline-accent"
            >
              <Picture image={pictureOf(m)} alt="" sizes="4rem" ratio="1 / 1" />
              {m.kind === "video" && (
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid size-8 place-items-center rounded-full bg-red text-white">
                    <Play aria-hidden className="ml-0.5 size-4 fill-current" />
                  </span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
