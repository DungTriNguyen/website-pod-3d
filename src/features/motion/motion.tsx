"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { whenIdle } from "@/shared/lib/gsap";

/** Độ dài nét vẽ tính theo pixel màn hình. SVG bị kéo giãn theo chiều cao từng bước nên không dùng thẳng getTotalLength được. */
function screenLength(path: SVGPathElement) {
  const svg = path.ownerSVGElement!;
  const { width, height } = svg.viewBox.baseVal;
  const [sx, sy] = [svg.clientWidth / width, svg.clientHeight / height];
  const total = path.getTotalLength();
  let sum = 0;
  let from = path.getPointAtLength(0);
  for (let i = 1; i <= 40; i++) {
    const to = path.getPointAtLength((total * i) / 40);
    sum += Math.hypot((to.x - from.x) * sx, (to.y - from.y) * sy);
    from = to;
  }
  return Math.ceil(sum) + 1;
}

/**
 * Hiệu ứng cuộn của cả web, đặt một lần trong khung trang. Component khác chỉ gắn thuộc tính data-fx:
 *   print   khối được "in" ra từ dưới lên khi cuộn tới, các khối cạnh nhau ra lần lượt
 *   drift   ảnh bên trong trôi chậm hơn trang
 *   roll    ảnh tròn lăn vào chỗ
 *   thread  sợi nhựa nối các bước, kéo dần ra theo tay cuộn (src/shared/page/steps.tsx)
 * Khối đang nằm trong màn hình lúc GSAP tải xong thì để yên, không giấu đi rồi hiện lại.
 */
export function Motion() {
  const pathname = usePathname();
  useEffect(
    () =>
      whenIdle(({ gsap, ScrollTrigger }) => {
        const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-fx="${name}"]`);
        const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;

        const prints = all("print").filter(below);
        if (prints.length) {
          gsap.set(prints, { clipPath: "inset(100% 0% 0% 0%)" });
          ScrollTrigger.batch(prints, {
            start: "top 92%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.9,
                ease: "power3.inOut",
                stagger: 0.09,
                clearProps: "clipPath",
              }),
          });
        }

        for (const el of all("drift"))
          gsap.fromTo(
            el.querySelectorAll("img"),
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );

        const rolls = all("roll").filter(below);
        if (rolls.length) {
          gsap.set(rolls, { xPercent: 45, rotation: 100, scale: 0.7 });
          ScrollTrigger.batch(rolls, {
            start: "top 100%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                xPercent: 0,
                rotation: 0,
                scale: 1,
                duration: 1.1,
                ease: "power3.out",
                stagger: 0.08,
                clearProps: "transform",
              }),
          });
        }

        const threads = (all("thread") as unknown as SVGPathElement[]).filter(below);
        for (const path of threads) {
          const length = () => screenLength(path);
          gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: path.closest("svg"),
                start: "top 68%",
                end: "bottom 68%",
                scrub: 0.4,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      }),
    [pathname],
  );
  return null;
}
