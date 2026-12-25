"use client";

import { fmt } from "@/domain/l10n";
import type { Size } from "@/domain/product";
import { useI18n } from "@/i18n/client";
import { cmLabel, decimal, sizeName } from "@/i18n/format";

/** Lon nước ngọt 330 ml: rộng 6,6 cm, cao 11,5 cm. Ai cũng từng cầm nên dễ hình dung cỡ. */
const can = { w: 6.6, h: 11.5 };
const box = { w: 340, h: 220, floor: 196 };

/** Vẽ món hàng và lon nước đúng tỷ lệ. Đồ phẳng (áo) thì không so. */
export function SizeCompare({ size, name }: { size: Size; name: string }) {
  const t = useI18n();
  const [w, depth, h] = size.cm;
  if (!depth) return null;
  const gap = 26;
  const scale = Math.min(168 / Math.max(h, can.h), (box.w - 40 - gap - 70) / (w + can.w));
  const item = { w: w * scale, h: h * scale };
  const c = { w: can.w * scale, h: can.h * scale };
  const left = (box.w + 60 - item.w - gap - c.w) / 2;
  const canX = left + item.w + gap;
  const lip = c.w * 0.12;
  const top = box.floor - item.h;
  const dim = left - 14;
  return (
    <figure data-fx="print">
      <svg
        viewBox={`0 0 ${box.w} ${box.h}`}
        role="img"
        aria-label={fmt(t.ui.compareAlt, { name, size: sizeName(size, t), cm: cmLabel(size, t) })}
        className="w-full bg-panel"
      >
        <rect x={left} y={top} width={item.w} height={item.h} className="fill-bg stroke-fg" strokeWidth="1.5" />
        <path d={`M${dim - 4} ${top} h8 M${dim} ${top} V${box.floor}`} className="fill-none stroke-fg" />
        <text x={dim - 8} y={(top + box.floor) / 2 + 4} textAnchor="end" className="fill-fg text-[12px]">
          {`${decimal(h, t)} cm`}
        </text>
        <g className="stroke-fg" strokeWidth="1.5" strokeLinejoin="round">
          <path
            d={`M${canX + lip} ${box.floor - c.h} h${c.w - lip * 2} l${lip} ${lip * 1.4} v${c.h - lip * 2.8} l${-lip} ${lip * 1.4} h${-(c.w - lip * 2)} l${-lip} ${-lip * 1.4} v${-(c.h - lip * 2.8)} z`}
            className="fill-red"
          />
          <path d={`M${canX} ${box.floor - c.h + lip * 1.4} h${c.w} M${canX} ${box.floor - lip * 1.4} h${c.w}`} />
        </g>
        <line x1="16" x2={box.w - 16} y1={box.floor} y2={box.floor} className="stroke-fg" strokeWidth="1.5" />
      </svg>
      <figcaption className="mt-3 text-[0.9375rem] text-soft">
        {fmt(t.ui.compareNote, { name, size: sizeName(size, t) })}
      </figcaption>
    </figure>
  );
}
