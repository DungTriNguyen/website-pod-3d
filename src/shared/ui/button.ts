import { cn } from "@/shared/lib/utils";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold transition-[color,background-color,border-color,scale] duration-200 active:scale-[0.97] disabled:opacity-50";
const tones = {
  primary: "bg-red text-white hover:bg-red-dark",
  outline: "border border-edge text-fg hover:border-fg",
  light: "bg-white text-ink hover:bg-sky",
} as const;

export const buttonClass = (tone: keyof typeof tones = "primary", className?: string) =>
  cn(base, tones[tone], className);
