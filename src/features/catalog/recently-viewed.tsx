"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { useDragScroll } from "@/shared/lib/drag-scroll";
import { addSeen, clearSeen, readSeen } from "@/shared/lib/seen";
import { cn } from "@/shared/lib/utils";
import { Picture } from "@/shared/ui";
import { type CardData, cardDataUrl } from "./card-data";

/**
 * Hàng "Bạn vừa xem". Trang chi tiết truyền current để ghi món đang xem và không lặp lại chính nó.
 * Dữ liệu lấy từ file tĩnh lúc khối này gần vào màn hình, nên giá luôn là giá mới nhất trên web.
 */
export function RecentlyViewed({ current, className }: { current?: string; className?: string }) {
  const { locale, ui } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<CardData[]>([]);

  useEffect(() => {
    const seen = readSeen().filter((s) => s !== current);
    if (current) addSeen(current);
    if (!seen.length || !box.current) return;
    const abort = new AbortController();
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        fetch(cardDataUrl(locale), { signal: abort.signal })
          .then((r) => (r.ok ? (r.json() as Promise<CardData[]>) : []))
          .then((all) => setItems(seen.flatMap((s) => all.find((c) => c.slug === s) ?? []).slice(0, 8)))
          .catch(() => {});
      },
      { rootMargin: "600px" },
    );
    io.observe(box.current);
    return () => {
      io.disconnect();
      abort.abort();
    };
  }, [current, locale]);

  return (
    <div ref={box}>
      {items.length > 0 && (
        <section aria-labelledby="vua-xem" className={cn("mt-16 lg:mt-24", className)}>
          <div className="flex flex-wrap items-end justify-between gap-x-6">
            <h2 id="vua-xem" className="text-title">
              {ui.seenTitle}
            </h2>
            <button
              type="button"
              onClick={() => {
                clearSeen();
                setItems([]);
              }}
              className="min-h-11 underline underline-offset-4 hover:text-accent"
            >
              {ui.seenClear}
            </button>
          </div>
          <Row items={items} />
        </section>
      )}
    </div>
  );
}

function Row({ items }: { items: CardData[] }) {
  const { to } = useI18n();
  const list = useRef<HTMLUListElement>(null);
  useDragScroll(list);
  return (
    <ul
      ref={list}
      className="-mx-5 mt-6 no-scrollbar flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 md:-mx-10 md:scroll-px-10 md:px-10"
    >
      {items.map((c) => (
        <li key={c.slug} className="w-36 shrink-0 snap-start sm:w-44">
          <Link href={to("product", c.slug)} className="group block">
            <Picture image={{ ...c.image, alt: "" }} sizes="11rem" ratio="1 / 1" />
            <span className="mt-2 block leading-snug font-semibold group-hover:text-accent">{c.name}</span>
            <span className="block text-[0.9375rem] text-soft">{c.price}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
