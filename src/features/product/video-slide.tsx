"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { fmt } from "@/domain/l10n";
import type { Video } from "@/domain/product";
import { useI18n } from "@/i18n/client";
import { track } from "@/shared/lib/track";
import { cn } from "@/shared/lib/utils";
import { Picture } from "@/shared/ui";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Chỉ hiện ảnh bìa cho tới khi khách bấm phát, nên trang có nhiều video vẫn nhẹ. Lướt sang ảnh khác thì video dừng. */
export function VideoSlide({ video, active, fit }: { video: Video; active: boolean; fit?: "contain" }) {
  const { ui } = useI18n();
  const [open, setOpen] = useState(false);
  const el = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!active) el.current?.pause();
  }, [active]);

  if (!open || (video.youtube && !active))
    return (
      <button
        type="button"
        aria-label={fmt(ui.play, { name: video.label })}
        onClick={() => {
          setOpen(true);
          track("video_play", { name: video.label });
        }}
        className="group/play absolute inset-0"
      >
        <Picture
          image={video.poster}
          alt=""
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="size-full"
          imgClassName={cn(fit === "contain" && "object-contain")}
        />
        <span className="absolute top-1/2 left-1/2 grid size-20 -translate-1/2 place-items-center rounded-full bg-red text-white transition-[scale] duration-300 ease-out-soft group-hover/play:scale-110">
          <Play aria-hidden className="ml-1 size-8 fill-current" />
        </span>
        <span className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4 text-left text-[0.9375rem]">
          <span className="rounded-full bg-white px-4 py-1.5 text-ink">{video.label}</span>
          <span className="rounded-full bg-white px-3 py-1.5 text-ink tabular-nums">{clock(video.seconds)}</span>
        </span>
      </button>
    );
  return video.youtube ? (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${video.youtube}?autoplay=1&rel=0&playsinline=1`}
      title={video.label}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      className="absolute inset-0 size-full bg-deep"
    />
  ) : (
    <video ref={el} src={video.src} controls autoPlay playsInline className="absolute inset-0 size-full bg-deep" />
  );
}
