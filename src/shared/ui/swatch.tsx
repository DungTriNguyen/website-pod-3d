import { type ColorKey, colors } from "@/domain/product";
import { cn } from "@/shared/lib/utils";

/** Chấm màu nhựa. "Nhiều màu" chia làm bốn phần. */
export function Swatch({ color, className }: { color: ColorKey; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block size-5 shrink-0 rounded-full border border-edge/60", className)}
      style={{
        background:
          colors[color] ??
          `conic-gradient(${colors.do} 0 25%, ${colors.vang} 0 50%, ${colors.la} 0 75%, ${colors.troi} 0)`,
      }}
    />
  );
}
