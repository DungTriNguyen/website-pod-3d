"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fmt } from "@/domain/l10n";
import { type ColorKey, colors } from "@/domain/product";
import { useI18n } from "@/i18n/client";
import { decimal, digits } from "@/i18n/format";
import { site } from "@/shared/config/site";
import { whenIdle } from "@/shared/lib/gsap";
import { Swatch, buttonClass } from "@/shared/ui";
import { BED, layers, outline, scene } from "./vase";

const filaments: ColorKey[] = ["do", "vang", "la", "troi", "tim"];
/** Bình cao 22 cm, mỗi lớp 0,2 mm */
const TOTAL = 1100;
const CM = 22;

/**
 * Cuộn tới đâu, máy in đắp chiếc bình tới đó. Không khóa thanh cuộn: hình vẽ chỉ dính lại (sticky) trong lúc bốn bước chữ đi qua.
 * HTML ban đầu là chiếc bình đã in xong, nên không có JavaScript hay khi giảm chuyển động thì vẫn xem được.
 */
export function LayerStory({ title, steps, cta }: { title: string; steps: string[][]; cta: string }) {
  const t = useI18n();
  const { ui } = t;
  const [color, setColor] = useState<ColorKey>("do");
  const svg = useRef<SVGSVGElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const height = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      whenIdle(({ gsap }) => {
        const root = svg.current!;
        const part = (name: string) => root.querySelector<SVGGElement>(`[data-part="${name}"]`)!;
        const [vase, ghost, nozzle, view] = ["vase", "ghost", "nozzle", "view"].map(part);
        const beads = [...vase.children] as SVGGElement[];
        const words = [...list.current!.children] as HTMLElement[];
        // Giữ sẵn hai ô số: lúc rời trang, hiệu ứng còn chạy thêm một nhịp khi ref đã trống
        const [layerText, heightText] = [count.current!, height.current!];
        const draw = (p: number) => {
          const s = scene(p);
          beads.forEach((bead, i) => {
            const k = Math.min(1, Math.max(0, s.at - i));
            const { x, w } = layers[i];
            const origin = i % 2 ? x + w : x;
            bead.setAttribute("transform", k === 1 ? "" : `translate(${origin * (1 - k)} 0) scale(${k} 1)`);
            bead.style.visibility = k ? "visible" : "hidden";
          });
          vase.setAttribute("transform", `translate(0 ${-s.lift})`);
          ghost.style.opacity = String(s.ghost);
          nozzle.setAttribute("transform", `translate(${s.nozzle.x} ${s.nozzle.y})`);
          nozzle.style.opacity = String(s.nozzle.opacity);
          view.setAttribute("transform", `translate(200 250) scale(${s.zoom}) translate(-200 -250)`);
          words.forEach((w, i) => (w.dataset.on = String(i === s.step)));
          const n = Math.round(s.printed * TOTAL);
          layerText.textContent = fmt(ui.printLayer, { n: digits(n, t), total: digits(TOTAL, t) });
          heightText.textContent = fmt(ui.printHeight, { cm: decimal(Math.round(s.printed * CM * 10) / 10, t) });
        };
        const state = { p: 0 };
        draw(0);
        gsap.matchMedia().add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023px)" }, ({ conditions }) => {
          // Chữ đang đọc nằm giữa màn hình ở máy tính, ở nửa dưới trên điện thoại
          const line = conditions!.wide ? "50%" : "72%";
          gsap.to(state, {
            p: 1,
            ease: "none",
            onUpdate: () => draw(state.p),
            scrollTrigger: { trigger: list.current, start: `top ${line}`, end: `bottom ${line}`, scrub: 0.5 },
          });
        });
        return () => draw(1);
      }),
    // Chỉ dựng lại khi đổi ngôn ngữ, mà đổi ngôn ngữ là mở trang khác
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <section aria-labelledby="lop-in" className="bg-panel">
      <div className="wrap lg:grid lg:grid-cols-2 lg:gap-x-16">
        <h2 id="lop-in" className="pt-16 pb-6 text-title lg:col-start-2 lg:pt-28 lg:pb-0">
          {title}
        </h2>
        <div className="sticky top-16 z-10 -mx-5 bg-panel md:-mx-10 lg:static lg:z-auto lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0">
          <div className="flex h-[52svh] flex-col px-5 pb-4 md:px-10 lg:sticky lg:top-20 lg:h-[calc(100svh-5rem)] lg:px-0 lg:py-8">
            <svg
              ref={svg}
              viewBox="0 0 400 520"
              role="img"
              aria-label={ui.printAlt}
              className="min-h-0 w-full grow overflow-hidden"
              style={{ color: colors[color] ?? undefined }}
            >
              <g data-part="view">
                <path d={`M60 ${BED + 4}h280`} className="stroke-fg" strokeWidth={8} strokeLinecap="round" />
                <g data-part="ghost" style={{ opacity: 0 }} className="fill-none stroke-edge">
                  <path d={outline} strokeWidth={1.5} />
                  <path
                    d={layers.flatMap((l, i) => (i % 2 ? [] : `M${l.x} ${l.y}h${l.w}`)).join("")}
                    strokeWidth={0.75}
                    strokeDasharray="5 4"
                  />
                </g>
                <g data-part="vase">
                  {layers.map((l, i) => (
                    <g key={i}>
                      <rect x={l.x} y={l.y} width={l.w} height={l.h - 0.7} rx={l.h / 2} fill="currentColor" />
                      <path d={l.ridges} className="stroke-ink" strokeOpacity={0.24} strokeWidth={l.h - 0.7} />
                    </g>
                  ))}
                </g>
                <g data-part="nozzle" style={{ opacity: 0 }}>
                  <path d="M0 -560V-40" stroke="currentColor" strokeWidth={5} className="transition-colors" />
                  <rect x={-22} y={-58} width={44} height={28} className="fill-fg" />
                  <path d="M-13-30h26v8L5-7v7H-5v-7L-13-22Z" className="fill-red" />
                </g>
              </g>
            </svg>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <p aria-hidden className="text-lg font-semibold tabular-nums">
                <span ref={count}>{fmt(ui.printLayer, { n: digits(TOTAL, t), total: digits(TOTAL, t) })}</span>
                <span ref={height} className="ml-4 font-normal text-soft">
                  {fmt(ui.printHeight, { cm: CM })}
                </span>
              </p>
              <div role="group" aria-label={ui.printColor} className="-mx-1.5 flex">
                {filaments.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={c === color}
                    aria-label={t.labels.colors[c]}
                    onClick={() => setColor(c)}
                    className="group grid size-11 place-items-center"
                  >
                    <Swatch
                      color={c}
                      className="size-7 outline-offset-3 outline-fg transition-[scale] duration-200 group-hover:scale-110 group-aria-pressed:outline-2"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="pb-16 lg:col-start-2 lg:pb-28">
          <ol ref={list}>
            {steps.map(([name, text], i) => (
              <li
                key={name}
                className="group flex items-center gap-5 py-6 motion-safe:min-h-[34svh] lg:motion-safe:min-h-[56svh]"
              >
                <span className="grid size-12 shrink-0 place-items-center self-start rounded-full bg-sky text-lg font-semibold text-ink transition-colors duration-300 group-data-[on=true]:bg-red group-data-[on=true]:text-white lg:self-auto">
                  {i + 1}
                </span>
                <span className="self-start lg:self-auto">
                  <span className="block text-xl font-semibold lg:text-2xl">{name}</span>
                  <span className="mt-1 block max-w-[46ch] text-soft lg:text-lg">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href={t.to("about")} className={buttonClass("outline")}>
            {fmt(cta, { shop: site.name })}
          </Link>
        </div>
      </div>
    </section>
  );
}
