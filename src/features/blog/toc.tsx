"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/domain/post";

/** Mục lục đi theo khi đọc trên máy tính, mục đang đọc được tô đậm. Trên điện thoại thì thu gọn thành một dòng. */
export function Toc({ headings, title }: { headings: Heading[]; title: string }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-15% 0px -70%" },
    );
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [headings]);
  if (headings.length < 2) return null;
  const list = (
    <ol className="mt-2">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            aria-current={active === h.id ? "location" : undefined}
            className="flex min-h-11 items-center border-l-3 border-line py-2 pl-4 leading-snug text-soft transition-colors hover:text-accent aria-[current=location]:border-red aria-[current=location]:text-fg lg:min-h-9"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <details className="group border-y border-line lg:hidden">
        <summary className="flex min-h-14 items-center font-semibold">{title}</summary>
        <div className="pb-4">{list}</div>
      </details>
      <nav aria-label={title} className="hidden lg:block">
        <p className="font-semibold">{title}</p>
        {list}
      </nav>
    </>
  );
}
