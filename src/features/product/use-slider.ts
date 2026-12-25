"use client";

import { type UIEvent, useCallback, useRef, useState } from "react";
import { useDragScroll } from "@/shared/lib/drag-scroll";

/** Dải trượt ngang dùng cuộn có sẵn của trình duyệt: vuốt bằng tay, kéo bằng chuột, không cần thư viện. */
export function useSlider<T extends HTMLElement>(count: number, start = 0) {
  const track = useRef<T>(null);
  useDragScroll(track);
  const [at, setAt] = useState(start);
  const go = useCallback(
    (i: number, smooth = true) => {
      const el = track.current;
      const next = (i + count) % count;
      el?.scrollTo({ left: next * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
    },
    [count],
  );
  const onScroll = (e: UIEvent<T>) => {
    const el = e.currentTarget;
    if (el.clientWidth) setAt(Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)));
  };
  return { track, at, setAt, go, onScroll };
}
