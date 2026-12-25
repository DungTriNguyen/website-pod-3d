"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { fmt } from "@/domain/l10n";
import type { GalleryItem } from "@/domain/product";
import { useI18n } from "@/i18n/client";
import { mediaSrc, mediaSrcSet } from "@/shared/lib/utils";
import { Thumbs } from "./gallery";
import { useSlider } from "./use-slider";
import { VideoSlide } from "./video-slide";

const round = "grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25";

/** Xem toàn màn hình: phím mũi tên để chuyển, Esc để đóng, bấm vào ảnh để phóng to rồi kéo xem từng góc. */
export function Lightbox({
  items,
  name,
  start,
  onClose,
  onMove,
}: {
  items: GalleryItem[];
  name: string;
  start: number;
  onClose: () => void;
  onMove: (i: number) => void;
}) {
  const { ui } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const { track, at, go, onScroll } = useSlider<HTMLUListElement>(items.length, start);
  const [zoom, setZoom] = useState(false);
  const item = items[at];

  useEffect(() => {
    dialog.current?.showModal();
    go(start, false);
    // Chỉ chạy một lần lúc mở
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const move = (i: number) => {
    setZoom(false);
    go(i);
  };
  const toggleZoom = () => setZoom((z) => !z);

  return (
    <dialog
      ref={dialog}
      aria-label={fmt(ui.photosTitle, { name })}
      onClose={() => {
        onMove(at);
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(at - 1);
        if (e.key === "ArrowRight") move(at + 1);
      }}
      className="on-ink fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-deep text-white transition-opacity duration-300 open:flex starting:open:opacity-0"
    >
      <div className="flex items-center justify-between gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
        <p aria-live="polite" className="tabular-nums">
          {at + 1} / {items.length}
        </p>
        <div className="flex gap-2">
          {item.kind === "image" && (
            <button type="button" aria-label={zoom ? ui.zoomOut : ui.zoomIn} onClick={toggleZoom} className={round}>
              {zoom ? <ZoomOut aria-hidden className="size-5" /> : <ZoomIn aria-hidden className="size-5" />}
            </button>
          )}
          <button type="button" aria-label={ui.close} onClick={() => dialog.current?.close()} className={round}>
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <div className="relative min-h-0 grow">
        <ul
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain"
        >
          {items.map((m, i) => (
            <li
              key={m.kind === "image" ? m.id : `video-${m.poster.id}`}
              inert={i !== at}
              className="relative h-full w-full shrink-0 snap-center snap-always"
            >
              {m.kind === "image" ? (
                <img
                  src={mediaSrc(m)}
                  srcSet={mediaSrcSet(m)}
                  sizes="100vw"
                  alt={m.alt}
                  width={m.width}
                  height={m.height}
                  loading="lazy"
                  onClick={toggleZoom}
                  className="absolute inset-0 size-full cursor-zoom-in object-contain"
                />
              ) : (
                <VideoSlide video={m} active={i === at} fit="contain" />
              )}
            </li>
          ))}
        </ul>
        {zoom && item.kind === "image" && <Zoomed key={at} item={item} onClose={toggleZoom} />}
        {items.length > 1 && !zoom && (
          <>
            <button
              type="button"
              aria-label={ui.prev}
              onClick={() => move(at - 1)}
              className={`${round} absolute top-1/2 left-4 hidden -translate-y-1/2 md:grid`}
            >
              <ArrowLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              aria-label={ui.next}
              onClick={() => move(at + 1)}
              className={`${round} absolute top-1/2 right-4 hidden -translate-y-1/2 md:grid`}
            >
              <ArrowRight aria-hidden className="size-5" />
            </button>
          </>
        )}
      </div>
      {items.length > 1 && (
        <Thumbs
          items={items}
          at={at}
          go={move}
          className="mx-auto max-w-full px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        />
      )}
    </dialog>
  );
}

/** Ảnh gấp đôi khung, cuộn được cả hai chiều; mở ra ở giữa ảnh. */
function Zoomed({ item, onClose }: { item: Extract<GalleryItem, { kind: "image" }>; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    el.scrollTo((el.scrollWidth - el.clientWidth) / 2, (el.scrollHeight - el.clientHeight) / 2);
  }, []);
  return (
    <div ref={box} className="absolute inset-0 overflow-auto overscroll-contain bg-deep">
      <img
        src={mediaSrc(item)}
        alt={item.alt}
        width={item.width}
        height={item.height}
        onClick={onClose}
        className="mx-auto h-auto w-[200%] max-w-none cursor-zoom-out md:w-[120%] lg:w-full"
      />
    </div>
  );
}
